// Garix Edge Function: notify-fanout
// Called by the trg_notifications_fanout database trigger (pg_net) for every
// notifications INSERT. Sends email (Resend) and/or SMS (Twilio) according to
// the recipient's notification_preferences, then stamps sent_at and records
// per-channel outcomes in notifications.data.fanout for auditability.
import { createClient } from 'jsr:@supabase/supabase-js@2';

const admin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

const EMAIL_FROM = Deno.env.get('FANOUT_EMAIL_FROM') ?? 'Garix <onboarding@resend.dev>';

async function sendEmail(to: string, subject: string, text: string): Promise<string> {
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return 'skipped:no-key';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: EMAIL_FROM, to: [to], subject, text }),
  });
  if (res.ok) return 'sent';
  return `error:${res.status}:${(await res.text()).slice(0, 200)}`;
}

async function sendSms(to: string, body: string): Promise<string> {
  const sid = Deno.env.get('TWILIO_ACCOUNT_SID');
  const token = Deno.env.get('TWILIO_AUTH_TOKEN');
  const from = Deno.env.get('TWILIO_FROM_NUMBER');
  if (!sid || !token || !from) return 'skipped:no-key';
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ To: to, From: from, Body: body }),
  });
  if (res.ok) return 'sent';
  return `error:${res.status}:${(await res.text()).slice(0, 200)}`;
}

/**
 * Phone push through Expo's push service (it forwards to Apple and Google). Devices register
 * their token in push_tokens; tokens Expo reports as no longer registered are removed.
 */
async function sendPush(
  userId: string,
  title: string,
  body: string | null,
  data: Record<string, unknown>,
): Promise<string> {
  const { data: tokens } = await admin.from('push_tokens').select('token').eq('user_id', userId);
  if (!tokens?.length) return 'skipped:no-device';
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  const expoToken = Deno.env.get('EXPO_ACCESS_TOKEN');
  if (expoToken) headers.Authorization = `Bearer ${expoToken}`;
  const messages = tokens.map((t) => ({
    to: t.token, title, body: body ?? undefined, data, sound: 'default', channelId: 'default', priority: 'high',
  }));
  const res = await fetch('https://exp.host/--/api/v2/push/send', { method: 'POST', headers, body: JSON.stringify(messages) });
  if (!res.ok) return `error:${res.status}:${(await res.text()).slice(0, 200)}`;
  const { data: tickets } = (await res.json()) as {
    data: { status: string; message?: string; details?: { error?: string } }[];
  };
  const gone = tickets
    .map((t, i) => (t.status === 'error' && t.details?.error === 'DeviceNotRegistered' ? tokens[i].token : null))
    .filter((t): t is string => !!t);
  if (gone.length) await admin.from('push_tokens').delete().in('token', gone);
  const sent = tickets.filter((t) => t.status === 'ok').length;
  const firstError = tickets.find((t) => t.status === 'error');
  return sent ? `sent:${sent}/${tickets.length}` : `error:${firstError?.details?.error ?? firstError?.message ?? 'unknown'}`;
}

/** Where the email's link should open. */
/** Website page the email points to: the notification's own link, else one by type. */
function linkFor(type: string, data: Record<string, unknown>): string {
  const link = typeof data.link === 'string' ? data.link : '';
  if (/^\/dashboard(\/|$)/.test(link)) return link;
  const id = (k: string) => (typeof data[k] === 'string' ? (data[k] as string) : '');
  switch (type) {
    case 'new_service_request':
      return '/dashboard/garage/requests';
    case 'new_message':
      return id('conversation_id') ? `/dashboard/messages/${id('conversation_id')}` : '/dashboard/messages';
    case 'new_quote':
    case 'job_completed':
      return id('request_id') ? `/dashboard/requests/${id('request_id')}` : '/dashboard/requests';
    default:
      return '/dashboard';
  }
}

Deno.serve(async (req) => {
  if (req.headers.get('x-fanout-secret') !== Deno.env.get('NOTIFY_FANOUT_SECRET')) {
    return json({ error: 'FORBIDDEN' }, 403);
  }

  const { notification_id } = await req.json().catch(() => ({}));
  if (!notification_id) return json({ error: 'MISSING_NOTIFICATION_ID' }, 400);

  const { data: n } = await admin
    .from('notifications')
    .select('*, user_profiles!notifications_user_id_fkey(email, mobile_number, full_name)')
    .eq('id', notification_id)
    .single();
  if (!n) return json({ error: 'NOT_FOUND' }, 404);
  if (n.sent_at) return json({ skipped: 'already-processed' });

  const { data: prefs } = await admin
    .from('notification_preferences')
    .select('*')
    .eq('user_id', n.user_id)
    .maybeSingle();

  const profile = n.user_profiles as { email: string; mobile_number: string | null; full_name: string } | null;
  const text = `${n.body ?? n.title}\n\nOpen Garix to view: ${Deno.env.get('APP_URL') ?? 'https://garix.ie'}${linkFor(n.type, (n.data ?? {}) as Record<string, unknown>)}`;

  const fanout: Record<string, string> = {};
  fanout.email =
    prefs?.email_enabled && profile?.email
      ? await sendEmail(profile.email, `Garix — ${n.title}`, text)
      : 'skipped:prefs';
  fanout.sms =
    prefs?.sms_enabled && profile?.mobile_number
      ? await sendSms(profile.mobile_number, `Garix: ${n.title}`)
      : 'skipped:prefs';
  // Push is on unless switched off (no preferences row yet = defaults).
  try {
    fanout.push =
      prefs?.push_enabled === false
        ? 'skipped:prefs'
        : await sendPush(n.user_id, n.title, n.body, {
          ...(n.data as Record<string, unknown>), notification_id: n.id, type: n.type,
        });
  } catch (e) {
    fanout.push = `error:${String(e).slice(0, 200)}`;
  }

  await admin
    .from('notifications')
    .update({
      sent_at: new Date().toISOString(),
      data: { ...(n.data as Record<string, unknown>), fanout },
    })
    .eq('id', notification_id);

  return json({ ok: true, fanout });
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
