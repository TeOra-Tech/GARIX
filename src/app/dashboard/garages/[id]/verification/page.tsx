'use client';

import { useParams } from 'next/navigation';
import { VerificationForm } from '@/components/garages/verification-form';
import { useOwnedGarage } from '@/lib/garages/portal';
import { useGarageVerification } from '@/lib/garages/verification';
import { BUSINESS_TYPE_LABELS, type BusinessType } from '@/lib/validation/verification';
import { cn } from '@/lib/utils';

const notice = 'mt-6 rounded-lg border p-4 text-sm';

export default function GarageVerificationPage() {
  const { id } = useParams<{ id: string }>();
  const garage = useOwnedGarage(id);
  const query = useGarageVerification(id);
  if (!garage.data) return null;

  const v = query.data?.verification ?? null;
  const live = garage.data.status === 'active';

  return (
    <section className="py-8">
      <h2 className="font-display text-2xl font-bold">Verification</h2>
      <p className="mt-1 max-w-2xl text-sm text-paper/70">
        We check every garage so customers know they are dealing with a real business.{' '}
        {live ? 'You can keep quoting while we check yours.' : 'You can quote once we’ve approved yours, usually within 3 working days.'}
      </p>

      {query.isPending && <p className="mt-6 text-paper/70">Loading…</p>}
      {query.isError && <p role="alert" className="mt-6 text-danger">Could not load your verification. Refresh to try again.</p>}

      {v?.status === 'submitted' && (
        <p role="status" className={cn(notice, 'border-warning/40 bg-warning/10')}>
          <strong>Being checked.</strong> We have your details and documents. We’ll let you know when we’ve looked at them.
        </p>
      )}
      {v?.status === 'approved' && (
        <p role="status" className={cn(notice, 'border-success/40 bg-success/10')}>
          <strong>Verified.</strong> Customers see a “Verified garage” badge on your profile. If your business details change, email{' '}
          <a href="mailto:support@garix.ie" className="text-volt-bright hover:underline">support@garix.ie</a>.
        </p>
      )}
      {v?.status === 'rejected' && (
        <p role="status" className={cn(notice, 'border-danger/40 bg-danger/10')}>
          <strong>We couldn’t verify this garage.</strong> {v.review_note} If you think this is wrong, email{' '}
          <a href="mailto:support@garix.ie" className="text-volt-bright hover:underline">support@garix.ie</a>.
        </p>
      )}
      {v?.status === 'more_info' && (
        <p role="status" className={cn(notice, 'border-warning/40 bg-warning/10')}>
          <strong>We need a bit more.</strong> {v.review_note}
        </p>
      )}

      {query.data && (!v || v.status === 'more_info') && (
        <VerificationForm garageId={id} previous={v} documents={query.data.documents} />
      )}
      {v && v.status !== 'more_info' && (
        <dl className="mt-6 grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-paper/70">Business type</dt><dd>{BUSINESS_TYPE_LABELS[v.business_type as BusinessType]}</dd>
          {v.cro_number && <><dt className="text-paper/70">CRO number</dt><dd>{v.cro_number}</dd></>}
          {v.business_name && <><dt className="text-paper/70">Business name</dt><dd>{v.business_name}</dd></>}
          <dt className="text-paper/70">VAT number</dt><dd>{v.vat_number ?? 'Not registered'}</dd>
        </dl>
      )}
    </section>
  );
}
