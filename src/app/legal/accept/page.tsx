'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { SignOutButton } from '@/components/auth/sign-out-button';

/** Only same-site paths: never send people to another site after accepting. */
function safeNext(raw: string | null): string {
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/dashboard';
}

function AcceptTerms() {
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  const [checked, setChecked] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function accept(e: React.FormEvent) {
    e.preventDefault();
    if (!checked) return setError('Tick the box to accept the terms and privacy policy.');
    setPending(true);
    setError(null);
    const { error: rpcError } = await createClient().rpc('accept_terms');
    if (rpcError) {
      setPending(false);
      return setError('Could not save your acceptance. Try again.');
    }
    // Full load so the dashboard layout re-checks on the server.
    window.location.assign(next);
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-gold-ink">Before you continue</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Our terms and privacy policy</h1>
      <p className="mt-3 text-paper/70">
        To use your Garix account, please read and accept our terms of service and privacy policy.
        If we’ve updated them since you last accepted, we ask again.
      </p>
      <ul className="mt-6 space-y-2">
        <li>
          <Link href="/legal/terms" target="_blank" className="font-medium text-navy underline underline-offset-2">
            Terms of service
          </Link>{' '}
          <span className="text-sm text-paper/70">(opens in a new tab)</span>
        </li>
        <li>
          <Link href="/legal/privacy" target="_blank" className="font-medium text-navy underline underline-offset-2">
            Privacy policy, including cookies
          </Link>{' '}
          <span className="text-sm text-paper/70">(opens in a new tab)</span>
        </li>
      </ul>

      <form onSubmit={accept} className="mt-8 space-y-4" noValidate>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 accent-volt"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
          <span>I have read and accept the terms of service and the privacy policy.</span>
        </label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn-primary" disabled={pending}>
            {pending ? 'Saving…' : 'Accept and continue'}
          </button>
          <SignOutButton />
        </div>
        <p className="text-sm text-paper/70">
          Don’t want to accept? You can sign out, or{' '}
          <Link href="/legal/delete-account" className="text-navy underline underline-offset-2">delete your account</Link>.
        </p>
      </form>
    </main>
  );
}

export default function AcceptTermsPage() {
  return (
    <Suspense fallback={null}>
      <AcceptTerms />
    </Suspense>
  );
}
