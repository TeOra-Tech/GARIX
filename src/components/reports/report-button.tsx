'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useFileReport } from '@/lib/reports/queries';
import { REPORT_CATEGORIES, reportSchema, type Reportable } from '@/lib/validation/report';
import { inputCls } from '@/components/auth/field';
import { cn } from '@/lib/utils';

/**
 * "Report" link that opens a short form under the item (DSA notice & action). Signed-out
 * visitors are asked to log in, or to email notice@garix.ie.
 */
export function ReportButton({ entityType, entityId, className }: { entityType: Reportable; entityId: string; className?: string }) {
  const id = useId();
  const pathname = usePathname();
  const file = useFileReport();
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [category, setCategory] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const what = entityType === 'review' ? 'review' : 'garage';
  const categories = REPORT_CATEGORIES.filter((c) => (c.for as readonly string[]).includes(entityType));

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && signedIn === null) {
      const { data } = await createClient().auth.getSession();
      setSignedIn(!!data.session);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = reportSchema.safeParse({ entityType, entityId, category, reason });
    if (!parsed.success) {
      const out: Record<string, string> = {};
      for (const i of parsed.error.issues) out[i.path.join('.')] ??= i.message;
      return setErrors(out);
    }
    setErrors({});
    file.mutate(parsed.data, { onSuccess: () => setDone(true) });
  }

  const failure =
    file.error?.message === 'ALREADY_REPORTED'
      ? `You've already reported this ${what} — we'll let you know what we decide.`
      : file.error?.message === 'NOT_SIGNED_IN'
        ? 'Please log in to report.'
        : file.isError
          ? 'Could not send your report. Try again, or email notice@garix.ie.'
          : null;

  return (
    <div className={className}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        className="inline-flex items-center gap-1 text-xs text-paper/70 underline-offset-2 hover:text-danger hover:underline"
      >
        <span aria-hidden>⚑</span> Report{entityType === 'garage' ? ' this garage' : ''}
      </button>

      {open && (
        <div id={`${id}-panel`} role="region" aria-label={`Report this ${what}`} className="mt-3 rounded-lg border border-ink-line bg-ink p-4 text-sm">
          {done ? (
            <p role="status">
              Thanks — we&rsquo;ve received your report. Our team will look at it and let you know what we decide.
            </p>
          ) : signedIn === null ? (
            <p className="text-paper/70">Loading…</p>
          ) : !signedIn ? (
            <p>
              To report this {what}, please{' '}
              <Link href={`/auth/login?next=${encodeURIComponent(pathname)}`} className="text-volt-bright underline">log in</Link>
              {' '}— or email{' '}
              <a href="mailto:notice@garix.ie" className="text-volt-bright underline">notice@garix.ie</a>
              {' '}with a link to it and what&rsquo;s wrong.
            </p>
          ) : (
            <form onSubmit={submit} noValidate>
              <fieldset>
                <legend className="font-medium">What&rsquo;s wrong with this {what}?</legend>
                <div className="mt-2 grid gap-1.5">
                  {categories.map((c) => (
                    <label key={c.value} className="flex items-center gap-2">
                      <input type="radio" name={`${id}-category`} value={c.value} checked={category === c.value} onChange={() => setCategory(c.value)} />
                      {c.label}
                    </label>
                  ))}
                </div>
                {errors.category && <p role="alert" className="mt-1 text-xs text-danger">{errors.category}</p>}
              </fieldset>
              <label htmlFor={`${id}-reason`} className="mt-3 block font-medium">Tell us more</label>
              <textarea
                id={`${id}-reason`}
                className={cn(inputCls, 'mt-1 min-h-24')}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={2000}
                placeholder="What's the problem, and how do you know?"
              />
              {errors.reason && <p role="alert" className="mt-1 text-xs text-danger">{errors.reason}</p>}
              <p className="mt-2 text-xs text-paper/70">
                We review every report against our policies and the law. False reports may lead to your account being restricted.
              </p>
              {failure && <p role="alert" className="mt-2 text-xs text-danger">{failure}</p>}
              <div className="mt-3 flex gap-2">
                <button type="submit" className="btn-primary !px-4 !py-2 text-sm" disabled={file.isPending}>
                  {file.isPending ? 'Sending…' : 'Send report'}
                </button>
                <button type="button" className="btn-ghost !px-4 !py-2 text-sm" onClick={() => setOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
