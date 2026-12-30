import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { helpContactSchema } from '@/lib/validation/help';

/**
 * "Talk to a person" from the Help window. Stores the message (help_contact_requests, kept
 * 12 months), emails support with the visitor as reply-to, and sends the visitor a short
 * confirmation. Anyone can use it, so it has a honeypot and a per-visitor / per-email limit.
 */
const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL ?? 'support@garix.ie';
const EMAIL_FROM = process.env.HELP_EMAIL_FROM ?? 'Garix <noreply@garix.ie>';
const LIMIT_PER_HOUR = 5;

function clientIpHash(request: Request): string | null {
  const ip =
    request.headers.get('x-nf-client-connection-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    null;
  if (!ip) return null;
  // Hashed with a server secret: we only need to recognise repeat visitors, not store IPs.
  return createHash('sha256').update(`${process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''}:${ip}`).digest('hex').slice(0, 32);
}

async function sendEmail(body: Record<string, unknown>): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: EMAIL_FROM, ...body }),
  });
  if (!res.ok) console.error('help contact: email failed', res.status);
  return res.ok;
}

export async function POST(request: Request) {
  const parsed = helpContactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  const d = parsed.data;
  // Honeypot filled in: pretend it worked.
  if (d.website) return NextResponse.json({ ok: true });

  const admin = createAdminClient();
  const ipHash = clientIpHash(request);
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const [byIp, byEmail] = await Promise.all([
    ipHash
      ? admin.from('help_contact_requests').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', since)
      : Promise.resolve({ count: 0 }),
    admin.from('help_contact_requests').select('id', { count: 'exact', head: true }).eq('email', d.email).gte('created_at', since),
  ]);
  if ((byIp.count ?? 0) >= LIMIT_PER_HOUR || (byEmail.count ?? 0) >= LIMIT_PER_HOUR) {
    return NextResponse.json({ error: 'RATE_LIMITED' }, { status: 429 });
  }

  // Signed in? Attach the account so support can find it.
  const {
    data: { user },
  } = await (await createClient()).auth.getUser();

  const { data: row, error } = await admin
    .from('help_contact_requests')
    .insert({
      name: d.name,
      email: d.email,
      message: d.message,
      page: d.page ?? null,
      context: d.context,
      user_id: user?.id ?? null,
      ip_hash: ipHash,
    })
    .select('id')
    .single();
  if (error) {
    console.error('help contact: insert failed', error.message);
    return NextResponse.json({ error: 'FAILED' }, { status: 500 });
  }

  const lines = [
    `From: ${d.name} <${d.email}>${user ? ` (signed in, user ${user.id})` : ' (not signed in)'}`,
    d.page ? `Page: ${d.page}` : null,
    d.context.query ? `They searched for: "${d.context.query}"` : null,
    d.context.articleRef ? `They were reading help article ${d.context.articleRef}` : null,
    '',
    d.message,
    '',
    `Reference: ${row.id}`,
  ].filter((l) => l !== null);

  const sent = await sendEmail({
    to: [SUPPORT_EMAIL],
    reply_to: d.email,
    subject: `Help request from ${d.name}`,
    text: lines.join('\n'),
  });
  if (sent) {
    await admin.from('help_contact_requests').update({ email_sent: true }).eq('id', row.id);
    // Nothing the sender typed goes in here: the address may belong to someone else.
    await sendEmail({
      to: [d.email],
      reply_to: SUPPORT_EMAIL,
      subject: 'We’ve got your message — Garix',
      text:
        'Hi,\n\nThanks for getting in touch. We’ve received your message and will reply by email within 1 working day.\n\n' +
        'If you didn’t contact us, you can ignore this email.\n\nGarix support\nsupport@garix.ie',
    });
  }

  return NextResponse.json({ ok: true });
}
