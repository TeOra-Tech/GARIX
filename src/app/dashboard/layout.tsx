import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionProfile, needsTermsAcceptance } from '@/lib/auth/server';
import { SignOutButton } from '@/components/auth/sign-out-button';
import { NotificationBell } from '@/components/notifications/bell';
import { DashboardNav } from '@/components/dashboard/nav';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionProfile();
  if (!session) redirect('/auth/login?next=/dashboard');
  if (await needsTermsAcceptance()) redirect('/legal/accept?next=/dashboard');

  return (
    // Pages marked data-fill-viewport (the message thread) get exactly the space under the header.
    <div className="min-h-screen has-[>[data-fill-viewport]]:flex has-[>[data-fill-viewport]]:h-dvh has-[>[data-fill-viewport]]:min-h-0 has-[>[data-fill-viewport]]:flex-col">
      <header className="sticky top-0 z-40 border-b border-ink-line bg-ink/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3" aria-label="Dashboard">
          <Link href="/dashboard" className="flex items-center gap-2 font-display text-xl font-bold tracking-wide">
            <Image src="/brand-mark.png" alt="Garix" width={36} height={36} priority />
            GARIX
          </Link>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <SignOutButton />
          </div>
        </nav>
        <DashboardNav role={session.profile.role} accountType={session.profile.account_type} />
      </header>
      {children}
    </div>
  );
}
