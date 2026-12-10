'use client';

import { usePathname } from 'next/navigation';
import { AuthHeader, SiteHeader } from './site-header';
import { HelpWidget } from '@/components/help/help-widget';

// Areas with their own header/navigation chrome — no marketing header there.
const HIDE_PREFIXES = ['/dashboard', '/admin'];

/** Renders the persistent public header everywhere except the app areas; log in / sign up get a slim one. */
export function SiteChrome() {
  const pathname = usePathname();
  if (HIDE_PREFIXES.some((p) => pathname.startsWith(p))) return null;
  // Help is on the public pages (and log in / sign up) for now; dashboards come later.
  return (
    <>
      {pathname.startsWith('/auth') ? <AuthHeader /> : <SiteHeader />}
      <HelpWidget />
    </>
  );
}
