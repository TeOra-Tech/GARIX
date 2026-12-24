'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGarageVerification } from '@/lib/garages/verification';

/** Asks the owner to send their documents, on every garage page until they have. */
export function VerifyPrompt({ garageId }: { garageId: string }) {
  const { data } = useGarageVerification(garageId);
  const href = `/dashboard/garages/${garageId}/verification`;
  if (usePathname() === href || !data) return null;
  const status = data.verification?.status;
  if (status && status !== 'more_info') return null;
  return (
    <p className="mt-4 rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm">
      {status ? 'We need a bit more to verify your garage. ' : 'Verify your garage: choose company or sole trader and send us your documents. '}
      <Link href={href} className="font-semibold text-volt-bright hover:underline">
        {status ? 'See what’s needed' : 'Start now'}
      </Link>
    </p>
  );
}
