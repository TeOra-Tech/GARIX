'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Field, inputCls } from '@/components/auth/field';
import {
  openPrivateDocument,
  submitVerificationError,
  useAddVerificationDocument,
  useRemoveVerificationDocument,
  useSubmitVerification,
  VERIFICATION_BUCKET,
  type VerificationDocument,
} from '@/lib/garages/verification';
import {
  BUSINESS_TYPE_LABELS,
  BUSINESS_TYPES,
  DOCUMENT_COPY,
  missingDocuments,
  REQUIRED_DOCUMENTS,
  verificationSchema,
  type BusinessType,
  type DocumentKind,
} from '@/lib/validation/verification';
import type { Tables } from '@/types/database';
import { cn } from '@/lib/utils';

const MAX_MB = 10;

const TYPE_HINTS: Record<BusinessType, string> = {
  company: 'Registered with the CRO, e.g. “Ltd” or “DAC”',
  sole_trader: 'You run the business yourself',
};

function DocumentField({
  garageId,
  kind,
  documents,
  error,
}: {
  garageId: string;
  kind: DocumentKind;
  documents: VerificationDocument[];
  error?: string;
}) {
  const add = useAddVerificationDocument(garageId);
  const remove = useRemoveVerificationDocument(garageId);
  const [problem, setProblem] = useState<string | null>(null);
  const { label, hint } = DOCUMENT_COPY[kind];
  const message =
    problem ??
    (add.isError ? 'Upload failed. Use a photo or PDF and try again.' : remove.isError ? 'Could not remove that file. Try again.' : null) ??
    (documents.length ? null : error);

  return (
    <div className="rounded-lg border border-ink-line p-4">
      <label htmlFor={`doc-${kind}`} className="block text-sm font-medium">{label}</label>
      <p id={`doc-${kind}-hint`} className="mt-1 text-sm text-paper/70">{hint}</p>
      {documents.length > 0 && (
        <ul className="mt-3 space-y-2">
          {documents.map((d) => (
            <li key={d.id} className="flex items-center gap-3 rounded-lg bg-ink-soft px-3 py-2 text-sm">
              <button
                type="button"
                className="min-w-0 truncate text-left text-volt-bright hover:underline"
                onClick={async () => {
                  if (!(await openPrivateDocument(VERIFICATION_BUCKET, d.storage_path))) setProblem('Could not open that file. Try again.');
                }}
              >
                {d.file_name}
              </button>
              <button
                type="button"
                aria-label={`Remove ${d.file_name}`}
                className="ml-auto shrink-0 text-xs text-paper/70 underline hover:text-danger"
                disabled={remove.isPending}
                onClick={() => remove.mutate(d)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        id={`doc-${kind}`}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf"
        aria-describedby={`doc-${kind}-hint`}
        disabled={add.isPending}
        className="mt-3 block w-full text-sm text-paper/70 file:mr-4 file:rounded-lg file:border-0 file:bg-ink-line file:px-4 file:py-2 file:text-paper"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          if (file.size > MAX_MB * 1024 * 1024) return setProblem(`That file is over ${MAX_MB} MB. Choose a smaller one.`);
          setProblem(null);
          add.mutate({ kind, file });
        }}
      />
      {add.isPending && <p role="status" className="mt-2 text-sm text-paper/70">Uploading…</p>}
      {message && <p role="alert" className="mt-2 text-sm text-danger">{message}</p>}
    </div>
  );
}

/** Business type, details and documents. The database checks the same rules on submit. */
export function VerificationForm({
  garageId,
  previous,
  documents,
}: {
  garageId: string;
  previous: Tables<'garage_verifications'> | null;
  documents: VerificationDocument[];
}) {
  const submit = useSubmitVerification(garageId);
  const [type, setType] = useState<BusinessType | null>((previous?.business_type as BusinessType | undefined) ?? null);
  const [croNumber, setCroNumber] = useState(previous?.cro_number ?? '');
  const [businessName, setBusinessName] = useState(previous?.business_name ?? '');
  const [vatRegistered, setVatRegistered] = useState(!!previous?.vat_number);
  const [vatNumber, setVatNumber] = useState(previous?.vat_number ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    const parsed = verificationSchema.safeParse({ businessType: type, croNumber, businessName, vatRegistered, vatNumber });
    if (!parsed.success) for (const i of parsed.error.issues) found[i.path.join('.')] ??= i.message;
    if (type) for (const k of missingDocuments(type, documents.map((d) => d.kind))) found[k] = `Add your ${DOCUMENT_COPY[k].label.toLowerCase().replace('photo id', 'photo ID')}`;
    setErrors(found);
    if (parsed.success && !Object.keys(found).length) submit.mutate(parsed.data);
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-8" noValidate>
      <fieldset>
        <legend className="font-display text-xl font-semibold">What type of business is it?</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {BUSINESS_TYPES.map((t) => (
            <label
              key={t}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition',
                type === t ? 'border-volt bg-volt/10' : 'border-ink-line bg-ink-soft hover:border-volt/50',
              )}
            >
              <input type="radio" name="businessType" className="mt-1 h-4 w-4 accent-volt" checked={type === t} onChange={() => { setType(t); setErrors({}); }} />
              <span>
                <span className="block font-medium">{BUSINESS_TYPE_LABELS[t]}</span>
                <span className="block text-sm text-paper/70">{TYPE_HINTS[t]}</span>
              </span>
            </label>
          ))}
        </div>
        {errors.businessType && <p role="alert" className="mt-2 text-sm text-danger">{errors.businessType}</p>}
      </fieldset>

      {type && (
        <>
          <section className="space-y-4">
            <h3 className="font-display text-xl font-semibold">Business details</h3>
            {type === 'company' && (
              <>
                <p className="text-sm text-paper/70">Give your CRO company number, your registered business name, or both.</p>
                <Field label="CRO company number" htmlFor="croNumber" error={errors.croNumber}>
                  <input id="croNumber" inputMode="numeric" className={inputCls} value={croNumber} onChange={(e) => setCroNumber(e.target.value)} placeholder="123456" />
                </Field>
              </>
            )}
            <Field label={type === 'company' ? 'Registered business name' : 'Business name'} htmlFor="businessName" error={errors.businessName}>
              <input id="businessName" className={inputCls} value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
            </Field>
            <label className="flex items-center gap-2 text-sm text-paper/80">
              <input type="checkbox" className="h-4 w-4 accent-volt" checked={vatRegistered} onChange={(e) => setVatRegistered(e.target.checked)} />
              The business is registered for VAT
            </label>
            {vatRegistered && (
              <Field label="VAT number" htmlFor="vatNumber" error={errors.vatNumber}>
                <input id="vatNumber" className={inputCls} value={vatNumber} onChange={(e) => setVatNumber(e.target.value)} placeholder="IE1234567FA" />
              </Field>
            )}
          </section>

          <section className="space-y-4">
            <h3 className="font-display text-xl font-semibold">Documents</h3>
            <p className="text-sm text-paper/70">
              Photos or PDFs, up to {MAX_MB} MB each. Only the Garix team can see them.{' '}
              <Link href="/legal/privacy" className="text-volt-bright hover:underline">How we handle your data</Link>
            </p>
            {REQUIRED_DOCUMENTS[type].map((k) => (
              <DocumentField key={k} garageId={garageId} kind={k} documents={documents.filter((d) => d.kind === k)} error={errors[k]} />
            ))}
          </section>

          {submit.isError && <p role="alert" className="text-sm text-danger">{submitVerificationError(submit.error)}</p>}
          {Object.keys(errors).length > 0 && <p role="alert" className="text-sm text-danger">Something is missing. Check the messages above.</p>}
          <button type="submit" className="btn-primary" disabled={submit.isPending}>
            {submit.isPending ? 'Sending…' : 'Send for checking'}
          </button>
        </>
      )}
    </form>
  );
}
