'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Tables } from '@/types/database';
import type { HelpArticleData, HelpContactInput } from '@/lib/validation/help';
import type { HelpArticle } from './search';

const ARTICLE_COLUMNS = 'id, ref, section_order, section_title, sort_order, question, answer, link_href, keywords';

/** Published help articles (readable by everyone). */
export function useHelpArticles(enabled = true) {
  return useQuery({
    queryKey: ['help_articles', 'published'],
    enabled,
    staleTime: 10 * 60 * 1000,
    queryFn: async (): Promise<HelpArticle[]> => {
      const { data, error } = await createClient()
        .from('help_articles')
        .select(ARTICLE_COLUMNS)
        .eq('published', true)
        .order('section_order')
        .order('sort_order');
      if (error) throw error;
      return data;
    },
  });
}

/** Anonymous "Did that help?" vote. Best effort: a failed vote isn't worth bothering anyone about. */
export async function voteHelpful(articleId: string, helpful: boolean): Promise<void> {
  await createClient().from('help_feedback').insert({ article_id: articleId, helpful });
}

/** A search that found nothing, so admins can see which answers are missing. */
export async function logMissedSearch(query: string): Promise<void> {
  const q = query.trim().slice(0, 200);
  if (q.length >= 2) await createClient().from('help_missed_searches').insert({ query: q });
}

export async function sendHelpContact(input: HelpContactInput): Promise<'ok' | 'rate_limited' | 'failed'> {
  const res = await fetch('/api/help/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (res.ok) return 'ok';
  return res.status === 429 ? 'rate_limited' : 'failed';
}

// ---------- admin ----------

export type AdminHelpArticle = Tables<'help_articles'> & { helpful: number; notHelpful: number };

export function useAdminHelpArticles() {
  return useQuery({
    queryKey: ['help_articles', 'admin'],
    queryFn: async (): Promise<AdminHelpArticle[]> => {
      const supabase = createClient();
      const [articles, feedback] = await Promise.all([
        supabase.from('help_articles').select('*').order('section_order').order('sort_order'),
        supabase.from('help_feedback').select('article_id, helpful'),
      ]);
      if (articles.error) throw articles.error;
      const counts = new Map<string, { yes: number; no: number }>();
      for (const f of feedback.data ?? []) {
        const c = counts.get(f.article_id) ?? { yes: 0, no: 0 };
        if (f.helpful) c.yes++;
        else c.no++;
        counts.set(f.article_id, c);
      }
      return articles.data.map((a) => ({ ...a, helpful: counts.get(a.id)?.yes ?? 0, notHelpful: counts.get(a.id)?.no ?? 0 }));
    },
  });
}

export function useSaveHelpArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string | null; data: HelpArticleData }) => {
      const row = {
        ref: data.ref,
        section_order: data.sectionOrder,
        section_title: data.sectionTitle,
        sort_order: data.sortOrder,
        question: data.question,
        answer: data.answer,
        link_href: data.linkHref ?? null,
        keywords: data.keywords,
        published: data.published,
      };
      const supabase = createClient();
      const { error } = id ? await supabase.from('help_articles').update(row).eq('id', id) : await supabase.from('help_articles').insert(row);
      if (error) throw new Error(error.code === '23505' ? 'REF_TAKEN' : 'FAILED');
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['help_articles'] }),
  });
}

export function useDeleteHelpArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await createClient().from('help_articles').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['help_articles'] }),
  });
}

export function useMissedSearches() {
  return useQuery({
    queryKey: ['help_missed_searches'],
    queryFn: async () => {
      const { data, error } = await createClient()
        .from('help_missed_searches')
        .select('query, created_at')
        .order('created_at', { ascending: false })
        .limit(300);
      if (error) throw error;
      // Group the same search (case-insensitive) and count it.
      const grouped = new Map<string, { query: string; count: number; last: string }>();
      for (const r of data) {
        const k = r.query.toLowerCase().trim();
        const g = grouped.get(k);
        if (g) g.count++;
        else grouped.set(k, { query: r.query, count: 1, last: r.created_at });
      }
      return [...grouped.values()].sort((a, b) => b.count - a.count || b.last.localeCompare(a.last));
    },
  });
}

export function useHelpContactRequests() {
  return useQuery({
    queryKey: ['help_contact_requests'],
    queryFn: async () => {
      const { data, error } = await createClient()
        .from('help_contact_requests')
        .select('id, name, email, message, page, context, email_sent, handled, created_at')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
  });
}

export function useMarkContactHandled() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, handled }: { id: string; handled: boolean }) => {
      const { error } = await createClient().from('help_contact_requests').update({ handled }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['help_contact_requests'] }),
  });
}
