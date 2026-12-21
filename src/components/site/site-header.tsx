'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

/** Whether someone is signed in (null while checking), kept in step with sign-in and sign-out. */
function useSignedIn(): boolean | null {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
  return signedIn;
}

/** Persistent public-site header (landing + all marketing/entry pages). */
export function SiteHeader() {
  const signedIn = useSignedIn();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3" aria-label="Main">
        <Link href="/" aria-label="Garix home" className="flex items-center">
          <Image src="/logo-horizontal.png" alt="Garix" width={150} height={37} priority className="h-9 w-auto" />
        </Link>
        <div className="hidden items-center gap-7 text-sm font-medium text-charcoal/70 md:flex">
          <Link href="/#for-drivers" className="transition hover:text-navy">For personal</Link>
          <Link href="/for-business" className="transition hover:text-navy">For business</Link>
          <Link href="/garages/register" className="transition hover:text-navy">For garages</Link>
        </div>
        <div className="flex min-w-[9rem] items-center justify-end gap-3">
          {signedIn ? (
            <Link href="/dashboard" className="btn-primary !px-5 !py-2.5 text-sm">Dashboard</Link>
          ) : signedIn === false ? (
            <>
              <Link href="/auth/login" className="text-sm font-medium text-navy transition hover:text-navy-soft">
                Log in
              </Link>
              <Link href="/auth/register" className="btn-primary !px-5 !py-2.5 text-sm">Sign up</Link>
            </>
          ) : null}
        </div>
      </nav>
    </header>
  );
}

/** Slim header for log in / sign up: the logo and a way back home, no auth buttons. */
export function AuthHeader() {
  return (
    <header className="border-b border-line bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3" aria-label="Main">
        <Link href="/" aria-label="Garix home" className="flex items-center">
          <Image src="/logo-horizontal.png" alt="Garix" width={150} height={37} priority className="h-9 w-auto" />
        </Link>
        <Link href="/" className="text-sm font-medium text-navy transition hover:text-navy-soft">
          <span aria-hidden>←</span> Back to home
        </Link>
      </nav>
    </header>
  );
}
