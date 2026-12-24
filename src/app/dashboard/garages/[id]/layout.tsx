'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useOwnedGarage } from '@/lib/garages/portal';
import { GarageNav } from '@/components/garages/garage-nav';
import { STATUS_BADGE, VerifiedBadge } from '@/components/garages/status-badge';
import { VerifyPrompt } from '@/components/garages/verify-prompt';

export default function GarageDashLayout({ children }: { children: React.ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const garage = useOwnedGarage(id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/dashboard/garages" className="text-sm text-paper/70 hover:text-volt-bright">
        &larr; My garages
      </Link>

      {garage.isPending && <p className="mt-6 text-paper/70">Loading garage…</p>}
      {garage.isError && (
        <p role="alert" className="mt-6 text-danger">
          Garage not found — it may have been transferred to a new owner.
        </p>
      )}

      {garage.data && (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold md:text-3xl">{garage.data.name}</h1>
            {STATUS_BADGE(garage.data.status)}
            {garage.data.verified_at && <VerifiedBadge />}
            {garage.data.status === 'active' && (
              <Link href={`/garages/${garage.data.slug}`} className="text-sm text-volt-bright hover:underline">
                View public page →
              </Link>
            )}
          </div>

          {!garage.data.verified_at && <VerifyPrompt garageId={garage.data.id} />}

          <div className="mt-6 gap-8 md:grid md:grid-cols-[200px_1fr]">
            <GarageNav garageId={garage.data.id} />
            <div className="min-w-0">{children}</div>
          </div>
        </>
      )}
    </div>
  );
}
