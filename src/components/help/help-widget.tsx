'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HelpAnswer } from './help-answer';
import { logMissedSearch, sendHelpContact, useHelpArticles, voteHelpful } from '@/lib/help/queries';
import { buildIndex, searchHelp, type HelpArticle } from '@/lib/help/search';
import { helpContactSchema } from '@/lib/validation/help';
import { cn } from '@/lib/utils';

type View =
  | { name: 'home' }
  | { name: 'topic'; section: number }
  | { name: 'article'; article: HelpArticle }
  | { name: 'contact' }
  | { name: 'sent' };

const inputCls =
  'w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-charcoal placeholder:text-charcoal/60 focus:border-navy';

function readVotes(): Record<string, boolean> {
  try {
    return JSON.parse(sessionStorage.getItem('garix-help-votes') ?? '{}');
  } catch {
    return {};
  }
}
function saveVote(ref: string, helpful: boolean) {
  try {
    sessionStorage.setItem('garix-help-votes', JSON.stringify({ ...readVotes(), [ref]: helpful }));
  } catch {
    /* private mode: fine */
  }
}

/** Garix Help: FAQ search and topics, "Did that help?", and "Talk to a person" by email. No AI. */
export function HelpWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>({ name: 'home' });
  const [history, setHistory] = useState<View[]>([]);
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [loggedMiss, setLoggedMiss] = useState<string | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const articles = useHelpArticles(open);

  const index = useMemo(() => buildIndex(articles.data ?? []), [articles.data]);
  const results = useMemo(() => (debounced.trim().length >= 2 ? searchHelp(index, debounced, 3) : []), [index, debounced]);
  const sections = useMemo(() => {
    const m = new Map<number, string>();
    for (const a of articles.data ?? []) m.set(a.section_order, a.section_title);
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }, [articles.data]);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 200);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (open && view.name === 'home') search.current?.focus();
  }, [open, view.name]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }
  function go(next: View) {
    setHistory((h) => [...h, view]);
    setView(next);
  }
  function back() {
    setHistory((h) => {
      const prev = h[h.length - 1];
      setView(prev ?? { name: 'home' });
      return h.slice(0, -1);
    });
  }
  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    setDebounced(query);
    const now = searchHelp(index, query, 3);
    if (now.length === 0 && query.trim().length >= 2 && loggedMiss !== query.trim()) {
      setLoggedMiss(query.trim());
      void logMissedSearch(query);
    }
    if (now.length === 1) go({ name: 'article', article: now[0].article });
  }

  const currentArticle = view.name === 'article' ? view.article : null;

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-controls="garix-help-panel"
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-navy px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-navy-soft"
      >
        <span aria-hidden className="text-base leading-none">?</span>
        {open ? 'Close help' : 'Help'}
      </button>

      {open && (
        <section
          id="garix-help-panel"
          role="dialog"
          aria-label="Garix Help"
          className="fixed bottom-20 right-4 z-50 flex max-h-[min(640px,calc(100vh-7rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between gap-2 bg-navy px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              {view.name !== 'home' && (
                <button type="button" onClick={back} className="rounded px-1.5 py-0.5 text-sm hover:bg-white/10" aria-label="Back">
                  ←
                </button>
              )}
              <h2 className="font-display text-base font-semibold">Garix Help</h2>
            </div>
            <button type="button" onClick={close} className="rounded px-2 py-0.5 text-lg leading-none hover:bg-white/10" aria-label="Close help">
              ×
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-4">
            {view.name === 'home' && (
              <>
                <p className="text-sm text-charcoal">Hi! Search our help articles, or choose a topic below.</p>
                <form onSubmit={submitSearch} className="mt-3" role="search">
                  <label htmlFor="garix-help-search" className="sr-only">Search help</label>
                  <input
                    ref={search}
                    id="garix-help-search"
                    type="search"
                    className={inputCls}
                    placeholder="e.g. How do I compare quotes?"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoComplete="off"
                    maxLength={200}
                  />
                </form>

                {articles.isPending && <p className="mt-4 text-sm text-charcoal/70">Loading…</p>}
                {articles.isError && (
                  <p role="alert" className="mt-4 text-sm text-danger">Help couldn&rsquo;t load. You can still email support@garix.ie.</p>
                )}

                <div aria-live="polite" className="mt-3">
                  {debounced.trim().length >= 2 && results.length > 0 && (
                    <ul className="space-y-2">
                      {results.map((r) => (
                        <li key={r.article.id}>
                          <button
                            type="button"
                            onClick={() => go({ name: 'article', article: r.article })}
                            className="w-full rounded-lg border border-line px-3 py-2.5 text-left text-sm font-medium text-navy hover:border-navy hover:bg-ink-soft"
                          >
                            {r.article.question}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {debounced.trim().length >= 2 && results.length === 0 && !articles.isPending && (
                    <div className="rounded-lg bg-ink-soft p-3 text-sm text-charcoal">
                      <p>We couldn&rsquo;t find an answer to that. Try other words, pick a topic, or ask us directly.</p>
                      <button type="button" onClick={() => go({ name: 'contact' })} className="mt-2 font-semibold text-navy underline">
                        Talk to a person
                      </button>
                    </div>
                  )}
                </div>

                {debounced.trim().length < 2 && sections.length > 0 && (
                  <>
                    <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-charcoal/70">Topics</h3>
                    <ul className="mt-2 grid grid-cols-1 gap-2">
                      {sections.map(([order, title]) => (
                        <li key={order}>
                          <button
                            type="button"
                            onClick={() => go({ name: 'topic', section: order })}
                            className="w-full rounded-lg border border-line px-3 py-2.5 text-left text-sm text-charcoal hover:border-navy hover:bg-ink-soft"
                          >
                            {title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </>
            )}

            {view.name === 'topic' && (
              <>
                <h3 className="font-display text-base font-semibold text-navy">
                  {sections.find(([o]) => o === view.section)?.[1]}
                </h3>
                <ul className="mt-3 space-y-2">
                  {(articles.data ?? [])
                    .filter((a) => a.section_order === view.section)
                    .map((a) => (
                      <li key={a.id}>
                        <button
                          type="button"
                          onClick={() => go({ name: 'article', article: a })}
                          className="w-full rounded-lg border border-line px-3 py-2.5 text-left text-sm text-navy hover:border-navy hover:bg-ink-soft"
                        >
                          {a.question}
                        </button>
                      </li>
                    ))}
                </ul>
              </>
            )}

            {currentArticle && (
              <ArticleView
                article={currentArticle}
                related={(articles.data ?? []).filter((a) => a.section_order === currentArticle.section_order && a.id !== currentArticle.id).slice(0, 3)}
                onOpen={(a) => go({ name: 'article', article: a })}
                onContact={() => go({ name: 'contact' })}
                onNavigate={close}
              />
            )}

            {view.name === 'contact' && (
              <ContactForm
                page={pathname}
                query={query.trim() || undefined}
                articleRef={history.length ? (history.filter((h) => h.name === 'article').pop() as { article: HelpArticle } | undefined)?.article.ref : undefined}
                onSent={() => setView({ name: 'sent' })}
              />
            )}

            {view.name === 'sent' && (
              <div role="status" className="text-sm text-charcoal">
                <p className="font-display text-base font-semibold text-navy">Thanks — we&rsquo;ve got your message.</p>
                <p className="mt-2">We&rsquo;ll reply by email within 1 working day. We&rsquo;ve sent you a copy of your message.</p>
              </div>
            )}
          </div>

          {view.name !== 'contact' && view.name !== 'sent' && (
            <footer className="border-t border-line px-4 py-3 text-xs text-charcoal/80">
              Can&rsquo;t find what you need?{' '}
              <button type="button" onClick={() => go({ name: 'contact' })} className="font-semibold text-navy underline">
                Talk to a person
              </button>
            </footer>
          )}
        </section>
      )}
    </>
  );
}

function ArticleView({
  article,
  related,
  onOpen,
  onContact,
  onNavigate,
}: {
  article: HelpArticle;
  related: HelpArticle[];
  onOpen: (a: HelpArticle) => void;
  onContact: () => void;
  onNavigate: () => void;
}) {
  const [vote, setVote] = useState<boolean | null>(() => readVotes()[article.ref] ?? null);
  const external = article.link_href?.startsWith('https://');

  function cast(helpful: boolean) {
    setVote(helpful);
    saveVote(article.ref, helpful);
    void voteHelpful(article.id, helpful);
  }

  return (
    <article>
      <h3 className="font-display text-base font-semibold text-navy">{article.question}</h3>
      <div className="mt-3">
        <HelpAnswer text={article.answer} />
      </div>
      {article.link_href &&
        (external ? (
          <a href={article.link_href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-navy underline">
            Find out more ↗
          </a>
        ) : (
          <Link href={article.link_href} onClick={onNavigate} className="mt-3 inline-block text-sm font-semibold text-navy underline">
            Go to this page →
          </Link>
        ))}

      <div className="mt-5 rounded-lg bg-ink-soft p-3 text-sm">
        {vote === null ? (
          <div className="flex items-center gap-3">
            <span className="text-charcoal">Did that help?</span>
            <button type="button" onClick={() => cast(true)} className="rounded-full border border-line bg-white px-3 py-1 hover:border-navy" aria-label="Yes, that helped">
              👍 Yes
            </button>
            <button type="button" onClick={() => cast(false)} className="rounded-full border border-line bg-white px-3 py-1 hover:border-navy" aria-label="No, that didn't help">
              👎 No
            </button>
          </div>
        ) : vote ? (
          <p role="status" className="text-charcoal">Thanks for letting us know.</p>
        ) : (
          <p role="status" className="text-charcoal">
            Sorry about that.{' '}
            <button type="button" onClick={onContact} className="font-semibold text-navy underline">Talk to a person</button>{' '}
            and we&rsquo;ll help.
          </p>
        )}
      </div>

      {related.length > 0 && (
        <>
          <h4 className="mt-5 text-xs font-semibold uppercase tracking-wider text-charcoal/70">Related</h4>
          <ul className="mt-2 space-y-1">
            {related.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => onOpen(a)} className="text-left text-sm text-navy hover:underline">
                  {a.question}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}

function ContactForm({ page, query, articleRef, onSent }: { page: string; query?: string; articleRef?: string; onSent: () => void }) {
  const [f, setF] = useState({ name: '', email: '', message: query ? `${query}\n\n` : '', website: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'rate_limited' | 'failed'>('idle');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = helpContactSchema.safeParse({ ...f, page, context: { query, articleRef } });
    if (!parsed.success) {
      const out: Record<string, string> = {};
      for (const i of parsed.error.issues) out[i.path.join('.')] ??= i.message;
      return setErrors(out);
    }
    setErrors({});
    setStatus('sending');
    const result = await sendHelpContact({ ...f, page, context: { query, articleRef } });
    if (result === 'ok') onSent();
    else setStatus(result);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3 text-sm">
      <div>
        <h3 className="font-display text-base font-semibold text-navy">Talk to a person</h3>
        <p className="mt-1 text-charcoal">Send us your question and we&rsquo;ll reply by email within 1 working day.</p>
      </div>
      <div>
        <label htmlFor="help-name" className="font-medium text-charcoal">Your name</label>
        <input id="help-name" className={cn(inputCls, 'mt-1')} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" maxLength={100} />
        {errors.name && <p role="alert" className="mt-1 text-xs text-danger">{errors.name}</p>}
      </div>
      <div>
        <label htmlFor="help-email" className="font-medium text-charcoal">Email</label>
        <input id="help-email" type="email" className={cn(inputCls, 'mt-1')} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" maxLength={200} />
        {errors.email && <p role="alert" className="mt-1 text-xs text-danger">{errors.email}</p>}
      </div>
      <div>
        <label htmlFor="help-message" className="font-medium text-charcoal">How can we help?</label>
        <textarea id="help-message" className={cn(inputCls, 'mt-1 min-h-28')} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} maxLength={3000} />
        {errors.message && <p role="alert" className="mt-1 text-xs text-danger">{errors.message}</p>}
      </div>
      {/* Honeypot: hidden from people, filled in by bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Leave this empty<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} /></label>
      </div>
      <p className="text-xs text-charcoal/80">
        Please don&rsquo;t include card details or passwords. We use your details only to answer you — see our{' '}
        <Link href="/legal/privacy" className="underline">privacy policy</Link>.
      </p>
      {status === 'rate_limited' && <p role="alert" className="text-xs text-danger">You&rsquo;ve sent a few messages already — please wait a while, or email support@garix.ie.</p>}
      {status === 'failed' && <p role="alert" className="text-xs text-danger">Couldn&rsquo;t send your message. Try again, or email support@garix.ie.</p>}
      <button type="submit" disabled={status === 'sending'} className="w-full rounded-full bg-navy px-5 py-2.5 font-semibold text-white hover:bg-navy-soft disabled:opacity-60">
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
