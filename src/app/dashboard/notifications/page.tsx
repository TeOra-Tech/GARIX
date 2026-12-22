'use client';

import Link from 'next/link';
import { useUserId } from '@/lib/messages/queries';
import { useNotificationPreferences, useUpdatePreferences } from '@/lib/notifications/queries';
import { useMyGarages } from '@/lib/garages/portal';

const CHANNELS = [
  {
    key: 'in_app_enabled' as const,
    label: 'In-app',
    description: 'The bell in your dashboard — quotes, messages, and account activity.',
  },
  {
    key: 'email_enabled' as const,
    label: 'Email',
    description: 'A copy of important notifications to your email address.',
  },
  {
    key: 'push_enabled' as const,
    label: 'Phone notifications',
    description: 'Alerts on phones where you use the Garix app, even when the app is closed.',
  },
  {
    key: 'sms_enabled' as const,
    label: 'SMS',
    description: 'Text messages for time-sensitive updates. Standard rates may apply.',
  },
];

// Garage owners only: what to be told about, on top of how.
const GARAGE_TOPICS = [
  {
    key: 'new_request_alerts' as const,
    label: 'New requests near me',
    description: 'When a customer posts a job in your area that matches your services.',
  },
];

export default function NotificationPreferencesPage() {
  const userId = useUserId();
  const prefs = useNotificationPreferences(userId.data ?? undefined);
  const update = useUpdatePreferences(userId.data ?? undefined);
  const garages = useMyGarages();
  const rows = garages.data?.length ? [...GARAGE_TOPICS, ...CHANNELS] : CHANNELS;

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Link href="/dashboard" className="text-sm text-paper/70 hover:text-volt-bright">
        &larr; Dashboard
      </Link>
      <h1 className="mt-2 font-display text-3xl font-bold">Notification preferences</h1>
      <p className="mt-2 text-paper/70">Choose how Garix reaches you.</p>

      {prefs.isPending && <p className="mt-8 text-paper/70">Loading…</p>}

      {prefs.isSuccess && (
        <div className="mt-8 divide-y divide-ink-line rounded-hex border border-ink-line bg-ink-soft">
          {rows.map((c) => {
            const enabled = prefs.data?.[c.key] ?? (c.key !== 'sms_enabled');
            return (
              <label key={c.key} className="flex cursor-pointer items-start justify-between gap-4 p-5">
                <span>
                  <span className="block font-medium">{c.label}</span>
                  <span className="mt-0.5 block text-sm text-paper/70">{c.description}</span>
                </span>
                <input
                  type="checkbox"
                  className="mt-1 h-5 w-5 accent-volt"
                  checked={enabled}
                  disabled={update.isPending}
                  onChange={(e) => update.mutate({ [c.key]: e.target.checked })}
                />
              </label>
            );
          })}
        </div>
      )}

      {update.isError && (
        <p role="alert" className="mt-4 text-sm text-danger">Could not save — try again.</p>
      )}
      {update.isSuccess && !update.isPending && (
        <p className="mt-4 text-sm text-volt-bright" role="status">Saved.</p>
      )}
    </main>
  );
}
