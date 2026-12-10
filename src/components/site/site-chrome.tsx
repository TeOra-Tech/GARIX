'use client';

import { usePathname } from 'next/navigation';
import { AuthHeader, SiteHeader } from './site-header';

// Areas with their own header/navigation chrome — no marketing header there.
const HIDE_PREFIXES = ['/dashboard', '/admin'];

/** Renders the persistent public header everywhere except the app areas; log in / sign up get a slim one. */
export function SiteChrome() {
  const pathname = usePathname();
  if (HIDE_PREFIXES.some((p) => pathname.startsWith(p))) return null;
  if (pathname.startsWith('/auth')) return <AuthHeader />;
  return <SiteHeader />;
}
