'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAdminReports, useResolveReport, type AdminReport } from '@/lib/reports/queries';
import { useSetReviewHidden } from '@/lib/admin/queries';
import { reportCategoryLabel } from '@/lib/validation/report';
import { inputCls } from '@/components/auth/field';
import { cn } from '@/lib/utils';

const STATUS_LABEL: Record<string, string> = { pending: 'Open', actioned: 'Action taken', dismissed: 'No action', reviewed: 'Reviewed' };

function ReportCard({ report }: { report: AdminReport }) {
  const resolve = useResolveReport();
  const hideReview = useSetReviewHidden();
  const [note, setNote] = useState('');
  const open = report.status === 'pending';
  const busy = resolve.isPending || hideReview.isPending;

  function decide(status: 'actioned' | 'dismissed') {
    resolve.mutate({ reportId: report.id, status, note });
  }

  function hideAndAction() {
    if (!report.target.reviewId) return;
    hideReview.mutate({ reviewId: report.target.reviewId, hidden: true }, { onSuccess: () => decide('actioned') });
  }

  return (
    <li className={cn('rounded-hex border p-6', open ? 'border-signal/40 bg-ink-soft' : 'border-ink-line bg-ink-soft opacity-80')}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-display font-semibold">
            {report.target.href ? (
              <Link href={report.target.href} className="hover:underline" target="_blank">{report.target.label}</Link>
            ) : (
              report.target.label
            )}
            {report.target.hidden && <span className="ml-2 text-xs text-signal-soft">(hidden from public)</span>}
          </p>
          <p className="mt-1 text-sm text-paper/70">
            {reportCategoryLabel(report.category)} · reported by {report.reporter?.full_name || report.reporter?.email || 'a user'} ·{' '}
            {new Date(report.created_at).toLocaleString('en-IE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <span className="rounded-full border border-ink-line px-2 py-0.5 text-xs text-paper/70">{STATUS_LABEL[report.status] ?? report.status}</span>
      </div>

      {report.target.detail && (
        <blockquote className="mt-3 border-l-2 border-ink-line pl-3 text-sm text-paper/80">{report.target.detail}</blockquote>
      )}
      <p className="mt-3 text-sm"><span className="font-medium">Report:</span> {report.reason}</p>

      {open ? (
        <div className="mt-4">
          <label htmlFor={`note-${report.id}`} className="text-sm font-medium">Note to the person who reported (optional)</label>
          <input id={`note-${report.id}`} className={cn(inputCls, 'mt-1')} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500}
            placeholder="e.g. We removed the review because it was about a different garage." />
          <div className="mt-3 flex flex-wrap gap-2">
            {report.target.reviewId && !report.target.hidden && (
              <button type="button" className="btn-primary !px-4 !py-2 text-sm" disabled={busy} onClick={hideAndAction}>Hide review and close</button>
            )}
            <button type="button" className="btn-ghost !px-4 !py-2 text-sm" disabled={busy} onClick={() => decide('actioned')}>Action taken — close</button>
            <button type="button" className="btn-ghost !px-4 !py-2 text-sm" disabled={busy} onClick={() => decide('dismissed')}>No breach — dismiss</button>
          </div>
          {(resolve.isError || hideReview.isError) && <p role="alert" className="mt-2 text-sm text-danger">Could not save the decision. Try again.</p>}
          <p className="mt-2 text-xs text-paper/70">The person who reported is told the outcome (with your note) by notification and email.</p>
        </div>
      ) : (
        report.resolution_note && <p className="mt-3 text-sm text-paper/70">Note sent: {report.resolution_note}</p>
      )}
    </li>
  );
}

export default function AdminReportsPage() {
  const [tab, setTab] = useState<'pending' | 'closed'>('pending');
  const reports = useAdminReports(tab);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Reports</h1>
      <p className="mt-2 text-sm text-paper/70">
        Reports of reviews and garages from the Report buttons on garix.ie. Decide each one against the Reviews policy,
        Community guidelines and the law (Notice &amp; Action procedure).
      </p>
      <div className="mt-6 flex gap-2" role="tablist" aria-label="Report status">
        {(['pending', 'closed'] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={cn('rounded-full border px-4 py-1.5 text-sm', tab === t ? 'border-volt text-volt-bright' : 'border-ink-line text-paper/70')}>
            {t === 'pending' ? 'Open' : 'Closed'}
          </button>
        ))}
      </div>
      {reports.isPending && <p className="mt-8 text-paper/70">Loading…</p>}
      {reports.isError && <p role="alert" className="mt-8 text-danger">Could not load reports.</p>}
      {reports.data?.length === 0 && <p className="mt-8 text-paper/70">{tab === 'pending' ? 'No open reports.' : 'No closed reports yet.'}</p>}
      <ul className="mt-6 space-y-4">
        {reports.data?.map((r) => <ReportCard key={r.id} report={r} />)}
      </ul>
    </main>
  );
}
