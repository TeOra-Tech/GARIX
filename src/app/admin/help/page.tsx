'use client';

import { useState } from 'react';
import {
  useAdminHelpArticles,
  useDeleteHelpArticle,
  useHelpContactRequests,
  useMarkContactHandled,
  useMissedSearches,
  useSaveHelpArticle,
  type AdminHelpArticle,
} from '@/lib/help/queries';
import { helpArticleSchema } from '@/lib/validation/help';
import { HelpAnswer } from '@/components/help/help-answer';
import { inputCls } from '@/components/auth/field';
import { cn } from '@/lib/utils';

type Tab = 'articles' | 'missed' | 'messages';

type Form = {
  ref: string; sectionOrder: string; sectionTitle: string; sortOrder: string;
  question: string; answer: string; linkHref: string; keywords: string; published: boolean;
};

function toForm(a?: AdminHelpArticle, next?: { section: number; title: string; sort: number }): Form {
  return a
    ? { ref: a.ref, sectionOrder: String(a.section_order), sectionTitle: a.section_title, sortOrder: String(a.sort_order),
        question: a.question, answer: a.answer, linkHref: a.link_href ?? '', keywords: a.keywords, published: a.published }
    : { ref: next ? `${next.section}.${next.sort}` : '', sectionOrder: String(next?.section ?? ''), sectionTitle: next?.title ?? '',
        sortOrder: String(next?.sort ?? ''), question: '', answer: '', linkHref: '', keywords: '', published: true };
}

function ArticleEditor({ article, defaults, onDone }: { article?: AdminHelpArticle; defaults?: { section: number; title: string; sort: number }; onDone: () => void }) {
  const save = useSaveHelpArticle();
  const remove = useDeleteHelpArticle();
  const [f, setF] = useState<Form>(() => toForm(article, defaults));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((s) => ({ ...s, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = helpArticleSchema.safeParse(f);
    if (!parsed.success) {
      const out: Record<string, string> = {};
      for (const i of parsed.error.issues) out[i.path.join('.')] ??= i.message;
      return setErrors(out);
    }
    setErrors({});
    save.mutate({ id: article?.id ?? null, data: parsed.data }, { onSuccess: onDone });
  }

  const field = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <input className={cn(inputCls, 'mt-1')} value={f[k] as string} onChange={(e) => set(k, e.target.value as never)} {...props} />
      {errors[k] && <span role="alert" className="mt-1 block text-xs text-danger">{errors[k]}</span>}
    </label>
  );

  return (
    <form onSubmit={submit} className="mt-3 space-y-3 rounded-lg border border-ink-line bg-ink p-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-4">
        {field('ref', 'Number', { placeholder: '2.4' })}
        {field('sectionOrder', 'Section no.', { inputMode: 'numeric' })}
        {field('sectionTitle', 'Section title')}
        {field('sortOrder', 'Order in section', { inputMode: 'numeric' })}
      </div>
      {field('question', 'Question')}
      <label className="block text-sm">
        <span className="font-medium">Answer</span>
        <textarea className={cn(inputCls, 'mt-1 min-h-32')} value={f.answer} onChange={(e) => set('answer', e.target.value)} maxLength={4000} />
        <span className="mt-1 block text-xs text-paper/70">Blank line = new paragraph · lines starting “- ” = bullet list · **bold** · emails become links.</span>
        {errors.answer && <span role="alert" className="mt-1 block text-xs text-danger">{errors.answer}</span>}
      </label>
      {f.answer && (
        <div className="rounded-lg border border-ink-line bg-white p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-paper/70">Preview</p>
          <HelpAnswer text={f.answer} />
        </div>
      )}
      {field('keywords', 'Also asked as (comma-separated words people might use)')}
      {field('linkHref', 'Link (optional: /page on Garix, or https://…)')}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={f.published} onChange={(e) => set('published', e.target.checked)} />
        Published (shown in Help)
      </label>
      {save.isError && (
        <p role="alert" className="text-sm text-danger">
          {save.error.message === 'REF_TAKEN' ? 'That number is already used by another article.' : 'Could not save. Try again.'}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn-primary !px-4 !py-2 text-sm" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save'}</button>
        <button type="button" className="btn-ghost !px-4 !py-2 text-sm" onClick={onDone}>Cancel</button>
        {article && (
          <button type="button" className="ml-auto text-sm text-danger hover:underline" disabled={remove.isPending}
            onClick={() => { if (confirm('Delete this help article? This can’t be undone.')) remove.mutate(article.id, { onSuccess: onDone }); }}>
            Delete article
          </button>
        )}
      </div>
    </form>
  );
}

function ArticlesTab() {
  const articles = useAdminHelpArticles();
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState<number | null>(null);
  const bySection = new Map<number, { title: string; items: AdminHelpArticle[] }>();
  for (const a of articles.data ?? []) {
    const s = bySection.get(a.section_order) ?? { title: a.section_title, items: [] };
    s.items.push(a);
    bySection.set(a.section_order, s);
  }

  if (articles.isPending) return <p className="mt-6 text-paper/70">Loading…</p>;
  if (articles.isError) return <p role="alert" className="mt-6 text-danger">Could not load help articles.</p>;

  return (
    <div className="mt-6 space-y-8">
      {[...bySection.entries()].sort((a, b) => a[0] - b[0]).map(([order, s]) => (
        <section key={order}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">{order}. {s.title}</h2>
            <button type="button" className="text-sm text-volt-bright hover:underline" onClick={() => { setAdding(order); setEditing(null); }}>
              + Add article
            </button>
          </div>
          {adding === order && (
            <ArticleEditor defaults={{ section: order, title: s.title, sort: Math.max(0, ...s.items.map((i) => i.sort_order)) + 1 }} onDone={() => setAdding(null)} />
          )}
          <ul className="mt-3 divide-y divide-ink-line rounded-hex border border-ink-line bg-ink-soft">
            {s.items.map((a) => (
              <li key={a.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button type="button" className="text-left font-medium hover:underline" onClick={() => setEditing(editing === a.id ? null : a.id)}>
                    <span className="text-paper/70">{a.ref}</span> {a.question}
                  </button>
                  <div className="flex items-center gap-3 text-xs text-paper/70">
                    {!a.published && <span className="rounded-full border border-signal/50 px-2 py-0.5 text-signal-soft">Hidden</span>}
                    <span title="Found it helpful">👍 {a.helpful}</span>
                    <span title="Didn't help" className={cn(a.notHelpful > a.helpful && 'font-semibold text-danger')}>👎 {a.notHelpful}</span>
                  </div>
                </div>
                {editing === a.id && <ArticleEditor article={a} onDone={() => setEditing(null)} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function MissedTab() {
  const missed = useMissedSearches();
  return (
    <div className="mt-6">
      <p className="text-sm text-paper/70">
        What people searched for when Help found nothing (last 90 days). Add an article, or add these words to an
        existing article&rsquo;s &ldquo;Also asked as&rdquo;.
      </p>
      {missed.isPending && <p className="mt-4 text-paper/70">Loading…</p>}
      {missed.data?.length === 0 && <p className="mt-4 text-paper/70">Nothing yet.</p>}
      <ul className="mt-4 divide-y divide-ink-line rounded-hex border border-ink-line bg-ink-soft">
        {missed.data?.map((m) => (
          <li key={m.query} className="flex items-center justify-between gap-3 p-3 text-sm">
            <span>&ldquo;{m.query}&rdquo;</span>
            <span className="text-xs text-paper/70">{m.count}× · last {new Date(m.last).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' })}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MessagesTab() {
  const messages = useHelpContactRequests();
  const mark = useMarkContactHandled();
  return (
    <div className="mt-6">
      <p className="text-sm text-paper/70">&ldquo;Talk to a person&rdquo; messages (kept 12 months). Each one was also emailed to support@garix.ie — reply from there.</p>
      {messages.isPending && <p className="mt-4 text-paper/70">Loading…</p>}
      {messages.data?.length === 0 && <p className="mt-4 text-paper/70">No messages yet.</p>}
      <ul className="mt-4 space-y-3">
        {messages.data?.map((m) => {
          const ctx = (m.context ?? {}) as { query?: string; articleRef?: string };
          return (
            <li key={m.id} className={cn('rounded-hex border p-4 text-sm', m.handled ? 'border-ink-line bg-ink-soft opacity-70' : 'border-signal/40 bg-ink-soft')}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p><span className="font-medium">{m.name}</span> · <a href={`mailto:${m.email}`} className="text-volt-bright underline">{m.email}</a></p>
                <span className="text-xs text-paper/70">
                  {new Date(m.created_at).toLocaleString('en-IE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  {!m.email_sent && ' · email not sent'}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap">{m.message}</p>
              <p className="mt-2 text-xs text-paper/70">
                {m.page && `From ${m.page}`}{ctx.query && ` · searched “${ctx.query}”`}{ctx.articleRef && ` · was reading ${ctx.articleRef}`}
              </p>
              <button type="button" className="mt-2 text-xs text-volt-bright hover:underline" disabled={mark.isPending}
                onClick={() => mark.mutate({ id: m.id, handled: !m.handled })}>
                {m.handled ? 'Mark as not handled' : 'Mark as handled'}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function AdminHelpPage() {
  const [tab, setTab] = useState<Tab>('articles');
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Help content</h1>
      <p className="mt-2 text-sm text-paper/70">The questions and answers in the Help window on garix.ie. Changes show straight away.</p>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Help sections">
        {([['articles', 'Articles'], ['missed', 'Searches with no answer'], ['messages', 'Messages']] as const).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={cn('rounded-full border px-4 py-1.5 text-sm', tab === k ? 'border-volt text-volt-bright' : 'border-ink-line text-paper/70')}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'articles' && <ArticlesTab />}
      {tab === 'missed' && <MissedTab />}
      {tab === 'messages' && <MessagesTab />}
    </main>
  );
}
