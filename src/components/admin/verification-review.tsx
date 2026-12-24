'use client';

import { useState } from 'react';
import { inputCls } from '@/components/auth/field';
import {
  useDeleteVerificationFiles,
  useReviewVerification,
  useSetCertificationVerified,
  type AdminGarage,
} from '@/lib/admin/queries';
import { openPrivateDocument, VERIFICATION_BUCKET } from '@/lib/garages/verification';
import {
  BUSINESS_TYPE_LABELS,
  DOCUMENT_COPY,
  reviewChecks,
  type BusinessType,
  type DocumentKind,
} from '@/lib/validation/verification';

const STATUS_COPY: Record<string, string> = {
  submitted: 'Ready to check',
  more_info: 'Waiting for the garage to send more',
  approved: 'Verified',
  rejected: 'Not verified',
};

function DocumentLink({ bucket, path, label }: { bucket: string; path: string; label: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <button type="button" className="text-left text-volt-bright hover:underline"
        onClick={async () => setFailed(!(await openPrivateDocument(bucket, path)))}>
        {label}
      </button>
      {failed && <span role="alert" className="ml-2 text-xs text-danger">Could not open it. Allow pop-ups and try again.</span>}
    </>
  );
}

/** The documents a garage sent, the checklist, and the decision. */
export function VerificationReview({ garage }: { garage: AdminGarage }) {
  const v = garage.garage_verifications;
  const review = useReviewVerification();
  const purge = useDeleteVerificationFiles();
  const certify = useSetCertificationVerified();
  const [ticked, setTicked] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const loc = garage.garage_locations.find((l) => l.is_primary) ?? garage.garage_locations[0];
  const docs = garage.garage_verification_documents;
  const checks = v ? reviewChecks(v) : [];
  const decided = v?.status === 'approved' || v?.status === 'rejected';
  const idLeft = decided && docs.some((d) => d.kind === 'photo_id');
  const decide = (decision: 'approved' | 'more_info' | 'rejected') =>
    review.mutate({ garageId: garage.id, decision, note: note.trim(), checks: ticked }, { onSuccess: () => { setTicked([]); setNote(''); } });

  return (
    <div className="mt-4 rounded-lg border border-ink-line bg-ink p-4 text-sm">
      <p className="font-medium">Verification: {v ? STATUS_COPY[v.status] : 'No documents sent yet'}</p>

      {v && (
        <>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
            <dt className="text-paper/70">Business type</dt><dd>{BUSINESS_TYPE_LABELS[v.business_type as BusinessType]}</dd>
            {v.cro_number && <><dt className="text-paper/70">CRO number</dt><dd>{v.cro_number}</dd></>}
            {v.business_name && <><dt className="text-paper/70">Business name</dt><dd>{v.business_name}</dd></>}
            <dt className="text-paper/70">VAT number</dt><dd>{v.vat_number ?? 'Not registered'}</dd>
            <dt className="text-paper/70">Account holder</dt><dd>{garage.user_profiles?.full_name}</dd>
            {loc && (
              <>
                <dt className="text-paper/70">Address given</dt>
                <dd>{[loc.line1, loc.line2, loc.town, `Co. ${loc.county}`, loc.eircode].filter(Boolean).join(', ')}</dd>
              </>
            )}
            {v.review_note && <><dt className="text-paper/70">Your last note</dt><dd>{v.review_note}</dd></>}
          </dl>
          <p className="mt-2 text-xs text-paper/70">
            Look up:{' '}
            <a href="https://core.cro.ie/" target="_blank" rel="noopener noreferrer" className="text-volt-bright hover:underline">CRO register</a>
            {' · '}
            <a href="https://ec.europa.eu/taxation_customs/vies/" target="_blank" rel="noopener noreferrer" className="text-volt-bright hover:underline">VIES (VAT)</a>
          </p>
        </>
      )}

      {docs.length > 0 && (
        <ul className="mt-3 space-y-1">
          {docs.map((d) => (
            <li key={d.id}>
              <DocumentLink bucket={VERIFICATION_BUCKET} path={d.storage_path} label={`${DOCUMENT_COPY[d.kind as DocumentKind].label}: ${d.file_name}`} />
              {d.uploaded_by !== garage.owner_id && <span className="ml-2 text-xs text-paper/70">(from a previous owner)</span>}
            </li>
          ))}
        </ul>
      )}

      {v?.status === 'submitted' && (
        <fieldset className="mt-4 space-y-2">
          <legend className="font-medium">Tick what you have checked</legend>
          {checks.map((c) => (
            <label key={c.id} className="flex items-start gap-2">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-volt" checked={ticked.includes(c.id)}
                onChange={(e) => setTicked((t) => (e.target.checked ? [...t, c.id] : t.filter((x) => x !== c.id)))} />
              {c.label}
            </label>
          ))}
        </fieldset>
      )}

      {v && (
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block text-paper/80">Message to the garage (needed to ask for more or reject)</span>
            <textarea rows={2} maxLength={1000} className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2">
            {v.status === 'submitted' && (
              <button type="button" className="btn-primary !px-4 !py-2 text-sm" onClick={() => decide('approved')}
                disabled={review.isPending || checks.some((c) => !ticked.includes(c.id))}>
                Approve
              </button>
            )}
            <button type="button" className="btn-ghost !px-4 !py-2 text-sm" onClick={() => decide('more_info')} disabled={review.isPending || !note.trim()}>
              Ask for more
            </button>
            {v.status !== 'rejected' && (
              <button type="button" className="btn-ghost !border-signal/50 !px-4 !py-2 text-sm text-signal-soft"
                onClick={() => decide('rejected')} disabled={review.isPending || !note.trim()}>
                Reject
              </button>
            )}
          </div>
          <p className="text-xs text-paper/70">The copy of the photo ID is deleted when you approve or reject.</p>
          {review.isError && <p role="alert" className="text-danger">Could not save that decision. Refresh and try again.</p>}
        </div>
      )}

      {idLeft && (
        <p role="alert" className="mt-3 flex flex-wrap items-center gap-3 text-danger">
          The photo ID copy could not be deleted.
          <button type="button" className="underline" disabled={purge.isPending} onClick={() => purge.mutate({ garageId: garage.id })}>
            {purge.isPending ? 'Deleting…' : 'Delete it now'}
          </button>
        </p>
      )}

      {garage.garage_certifications.length > 0 && (
        <div className="mt-4 border-t border-ink-line pt-3">
          <p className="font-medium">Certifications</p>
          <ul className="mt-2 space-y-2">
            {garage.garage_certifications.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3">
                <span>{[c.name, c.issuing_body].filter(Boolean).join(', ')}</span>
                {c.document_path ? <DocumentLink bucket="certifications" path={c.document_path} label="View document" /> : <span className="text-paper/70">No document</span>}
                <button type="button" className="underline" disabled={certify.isPending} onClick={() => certify.mutate({ id: c.id, verified: !c.verified })}>
                  {c.verified ? 'Remove “Verified”' : 'Mark as verified'}
                </button>
              </li>
            ))}
          </ul>
          {certify.isError && <p role="alert" className="mt-2 text-danger">Could not update the certification. Try again.</p>}
        </div>
      )}
    </div>
  );
}
