'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { inputCls } from '@/components/auth/field';

type State =
  | { step: 'checking' }
  | { step: 'ok' }
  | { step: 'challenge'; factorId: string }
  | { step: 'enroll'; factorId: string; qr: string; secret: string }
  | { step: 'error'; message: string };

/**
 * Admin powers need two-factor sign-in (is_admin() requires aal2, migration 00037). Until the
 * session is at aal2 the admin area shows either the authenticator set-up or the code prompt.
 */
export function AdminMfaGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [state, setState] = useState<State>({ step: 'checking' });
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const check = useCallback(async () => {
    const supabase = createClient();
    const { data: aal, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aalError) return setState({ step: 'error', message: 'Could not check your sign-in. Refresh the page.' });
    if (aal.currentLevel === 'aal2') return setState({ step: 'ok' });

    const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();
    if (listError) return setState({ step: 'error', message: 'Could not load your two-factor settings. Refresh the page.' });
    const verified = factors.totp.find((f) => f.status === 'verified');
    if (verified) return setState({ step: 'challenge', factorId: verified.id });

    // Clear any half-finished set-up, then start a fresh one.
    for (const f of factors.all.filter((f) => f.status === 'unverified')) {
      await supabase.auth.mfa.unenroll({ factorId: f.id });
    }
    const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Garix admin' });
    if (enrollError || !enrolled) {
      return setState({
        step: 'error',
        message: 'Could not start two-factor set-up. Check that TOTP is enabled in Supabase (Authentication → Multi-Factor).',
      });
    }
    setState({ step: 'enroll', factorId: enrolled.id, qr: enrolled.totp.qr_code, secret: enrolled.totp.secret });
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (state.step !== 'challenge' && state.step !== 'enroll') return;
    if (!/^\d{6}$/.test(code.trim())) return setError('Enter the 6-digit code from your authenticator app.');
    setError(null);
    setPending(true);
    const { error: verifyError } = await createClient().auth.mfa.challengeAndVerify({ factorId: state.factorId, code: code.trim() });
    setPending(false);
    if (verifyError) return setError('That code didn’t work. Check the time on your phone and try the next code.');
    setCode('');
    // The session is now aal2: reload admin data with the new rights.
    await qc.invalidateQueries();
    router.refresh();
    setState({ step: 'ok' });
  }

  if (state.step === 'ok') return <>{children}</>;

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-2xl font-bold">Two-factor sign-in</h1>
      {state.step === 'checking' && <p className="mt-4 text-paper/70">Checking your sign-in…</p>}
      {state.step === 'error' && <p role="alert" className="mt-4 text-danger">{state.message}</p>}

      {state.step === 'enroll' && (
        <>
          <p className="mt-3 text-sm text-paper/80">
            Admin access needs a second step. Scan this code with an authenticator app (Google Authenticator,
            Microsoft Authenticator, 1Password…), then enter the 6-digit code it shows.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- data URL QR code from Supabase */}
          <img src={state.qr} alt="QR code to add Garix to your authenticator app" className="mt-5 h-48 w-48 rounded-lg border border-ink-line bg-white p-2" />
          <p className="mt-3 text-xs text-paper/70">
            Can&rsquo;t scan? Enter this key instead: <code className="break-all font-mono">{state.secret}</code>
          </p>
        </>
      )}
      {state.step === 'challenge' && (
        <p className="mt-3 text-sm text-paper/80">Enter the 6-digit code from your authenticator app to open the admin area.</p>
      )}

      {(state.step === 'enroll' || state.step === 'challenge') && (
        <form onSubmit={verify} className="mt-5" noValidate>
          <label htmlFor="mfa-code" className="text-sm font-medium">Authenticator code</label>
          <input
            id="mfa-code"
            className={`${inputCls} mt-1 tracking-widest`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            autoFocus
          />
          {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
          <button type="submit" className="btn-primary mt-4 w-full" disabled={pending}>
            {pending ? 'Checking…' : state.step === 'enroll' ? 'Turn on two-factor and continue' : 'Continue'}
          </button>
        </form>
      )}
    </main>
  );
}
