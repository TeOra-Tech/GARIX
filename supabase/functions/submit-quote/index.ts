// Garix Edge Function: submit-quote
// Client-side quote INSERTs are blocked by RLS on purpose:
// submitting a quote must atomically (a) spend credits and (b) create the
// quote, or do neither. This function runs with the service role.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';

// Everything from the client is validated here; totals are worked out from the line items
// (any labourCost / partsCost the client sends is ignored), so a quote's price always matches
// what the customer sees itemised.
const itemSchema = z.object({
  item_type: z.enum(['labour', 'part']),
  description: z.string().trim().min(2).max(200),
  quantity: z.coerce.number().positive().max(999),
  unit_price: z.coerce.number().min(0).max(100000),
});
const bodySchema = z.object({
  requestId: z.string().uuid(),
  garageId: z.string().uuid(),
  isPriority: z.boolean().default(false),
  estimatedDurationHours: z.coerce.number().positive().max(999).nullish(),
  earliestStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullish(),
  warrantyInfo: z.string().trim().max(500).nullish(),
  notes: z.string().trim().max(1000).nullish(),
  items: z.array(itemSchema).min(1).max(30),
});

/** Labour and parts nets, summed in cents like the database's line_total (round(qty * price, 2)). */
function totals(items: z.infer<typeof itemSchema>[]) {
  let labour = 0, parts = 0;
  for (const i of items) {
    const cents = Math.round(i.quantity * i.unit_price * 100);
    if (i.item_type === 'labour') labour += cents; else parts += cents;
  }
  return { labour: labour / 100, parts: parts / 100 };
}

// Browsers preflight cross-origin functions.invoke calls — without these
// headers the quote form fails in every real browser (Node clients never hit it).
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const auth = req.headers.get('Authorization') ?? '';
  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  const asUser = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: auth } } },
  );

  const { data: { user } } = await asUser.auth.getUser();
  if (!user) return json({ error: 'UNAUTHENTICATED' }, 401);

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'INVALID_INPUT', detail: parsed.error.issues[0]?.message }, 400);
  const { requestId, garageId, isPriority, estimatedDurationHours, earliestStartDate, warrantyInfo, notes, items } = parsed.data;
  const { labour: labourCost, parts: partsCost } = totals(items);
  // The earliest start can't be before today (Irish date).
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Dublin' });
  if (earliestStartDate && earliestStartDate < today) return json({ error: 'INVALID_INPUT', detail: 'Start date is in the past' }, 400);

  // 1. Caller must own the garage, and garage must be active
  const { data: garage } = await admin
    .from('garages').select('id, status, owner_id')
    .eq('id', garageId).single();
  if (!garage || garage.owner_id !== user.id) return json({ error: 'FORBIDDEN' }, 403);
  if (garage.status !== 'active') return json({ error: 'GARAGE_NOT_ACTIVE' }, 403);

  // 2. Request must be open, and not the garage owner's own
  // (the counties a garage serves decide which requests it sees, and with its services
  // which it is notified about; they don't limit who may quote)
  const { data: request } = await admin
    .from('service_requests').select('id, status, customer_id')
    .eq('id', requestId).single();
  if (!request || !['open', 'quoted'].includes(request.status)) {
    return json({ error: 'REQUEST_NOT_OPEN' }, 409);
  }
  if (request.customer_id === user.id) return json({ error: 'OWN_REQUEST' }, 403);

  // 3-4. Plan-aware charge: Pro → free/unlimited; Basic → daily cap + credits.
  // charge_for_quote centralises the plan rules and returns the credits taken
  // (0 for Pro). When plans are disabled it behaves like the old credit flow.
  const { data: charged, error: spendErr } = await admin.rpc('charge_for_quote', {
    p_garage_id: garageId,
    p_is_priority: isPriority,
    p_request_id: requestId,
  });
  if (spendErr) {
    const code = spendErr.message.includes('INSUFFICIENT_CREDITS')
      ? 402
      : spendErr.message.includes('QUOTE_DAILY_LIMIT')
        ? 429
        : 500;
    return json({ error: spendErr.message }, code);
  }
  const cost: number = charged ?? 0;

  // 5. Create the quote (+ items); refund credits if it fails
  const { data: quote, error: quoteErr } = await admin
    .from('quotes')
    .insert({
      request_id: requestId, garage_id: garageId,
      labour_cost: labourCost, parts_cost: partsCost,
      is_priority: isPriority, credits_charged: cost,
      estimated_duration_hours: estimatedDurationHours ?? null,
      earliest_start_date: earliestStartDate ?? null,
      warranty_info: warrantyInfo || null, notes: notes || null,
    })
    .select().single();

  const refund = async () => {
    if (cost > 0) {
      await admin.rpc('add_credits', {
        p_garage_id: garageId, p_amount: cost, p_type: 'refund',
        p_description: `Refund: quote creation failed on ${requestId}`,
      });
    }
  };
  if (quoteErr) {
    await refund();
    return quoteErr.code === '23505' ? json({ error: 'ALREADY_QUOTED' }, 409) : json({ error: 'QUOTE_FAILED' }, 500);
  }

  // Only the known fields of each line item are stored.
  const { error: itemsErr } = await admin.from('quote_items').insert(
    items.map((i) => ({ quote_id: quote.id, item_type: i.item_type, description: i.description, quantity: i.quantity, unit_price: i.unit_price })),
  );
  if (itemsErr) {
    await admin.from('quotes').delete().eq('id', quote.id);
    await refund();
    return json({ error: 'QUOTE_FAILED' }, 500);
  }

  await admin.from('service_requests')
    .update({ status: 'quoted' }).eq('id', requestId).eq('status', 'open');

  // 6. Notify the customer (in-app row; email/SMS fan-out picks this up)
  const { data: sr } = await admin
    .from('service_requests').select('customer_id, title').eq('id', requestId).single();
  if (sr) {
    await admin.from('notifications').insert({
      user_id: sr.customer_id, type: 'new_quote',
      title: 'New quote received',
      body: `A garage has quoted on “${sr.title}”.`,
      data: { request_id: requestId, quote_id: quote.id },
    });
  }

  return json({ quote });
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status, headers: { 'Content-Type': 'application/json', ...CORS },
  });
}
