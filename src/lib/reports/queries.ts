'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Tables } from '@/types/database';
import type { ReportData } from '@/lib/validation/report';

export type ReportRow = Tables<'reports'>;

/** File a report as the signed-in user (RLS: reporter_id must be the caller). */
export function useFileReport() {
  return useMutation({
    mutationFn: async (r: ReportData) => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('NOT_SIGNED_IN');
      const { error } = await supabase.from('reports').insert({
        reporter_id: user.id,
        entity_type: r.entityType,
        entity_id: r.entityId,
        category: r.category,
        reason: r.reason,
      });
      // 23505: this person already has an open report on this item.
      if (error) throw new Error(error.code === '23505' ? 'ALREADY_REPORTED' : 'FAILED');
    },
  });
}

// ---------- admin ----------

export type AdminReport = ReportRow & {
  reporter: { full_name: string | null; email: string | null } | null;
  /** What was reported, resolved for display. */
  target: { label: string; detail: string | null; href: string | null; reviewId: string | null; hidden: boolean | null };
};

export function useAdminReports(status: 'pending' | 'closed') {
  return useQuery({
    queryKey: ['admin', 'reports', status],
    queryFn: async (): Promise<AdminReport[]> => {
      const supabase = createClient();
      let q = supabase
        .from('reports')
        .select('*, reporter:user_profiles!reports_reporter_id_fkey(full_name, email)')
        .order('created_at', { ascending: status === 'pending' })
        .limit(200);
      q = status === 'pending' ? q.eq('status', 'pending') : q.neq('status', 'pending');
      const { data, error } = await q;
      if (error) throw error;
      const rows = data as unknown as (ReportRow & { reporter: AdminReport['reporter'] })[];

      const reviewIds = rows.filter((r) => r.entity_type === 'review').map((r) => r.entity_id);
      const garageIds = rows.filter((r) => r.entity_type === 'garage').map((r) => r.entity_id);
      const [reviews, garages] = await Promise.all([
        reviewIds.length
          ? supabase.from('reviews').select('id, body, rating_overall, is_hidden, garages(name, slug)').in('id', reviewIds)
          : Promise.resolve({ data: [] as never[] }),
        garageIds.length
          ? supabase.from('garages').select('id, name, slug').in('id', garageIds)
          : Promise.resolve({ data: [] as never[] }),
      ]);
      type ReviewTarget = { id: string; body: string | null; rating_overall: number; is_hidden: boolean; garages: { name: string; slug: string } | null };
      const reviewById = new Map(((reviews.data ?? []) as unknown as ReviewTarget[]).map((r) => [r.id, r]));
      const garageById = new Map(((garages.data ?? []) as { id: string; name: string; slug: string }[]).map((g) => [g.id, g]));

      return rows.map((r) => {
        if (r.entity_type === 'review') {
          const rev = reviewById.get(r.entity_id);
          return {
            ...r,
            target: rev
              ? {
                  label: `${rev.rating_overall}★ review of ${rev.garages?.name ?? 'a garage'}`,
                  detail: rev.body,
                  href: rev.garages ? `/garages/${rev.garages.slug}` : null,
                  reviewId: rev.id,
                  hidden: rev.is_hidden,
                }
              : { label: 'Review (since deleted)', detail: null, href: null, reviewId: null, hidden: null },
          };
        }
        const g = garageById.get(r.entity_id);
        return {
          ...r,
          target: g
            ? { label: `Garage: ${g.name}`, detail: null, href: `/garages/${g.slug}`, reviewId: null, hidden: null }
            : { label: 'Garage (since deleted)', detail: null, href: null, reviewId: null, hidden: null },
        };
      });
    },
  });
}

/** Admin decision. The reporter is notified by the database (00035). */
export function useResolveReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ reportId, status, note }: { reportId: string; status: 'actioned' | 'dismissed'; note?: string }) => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { error } = await supabase
        .from('reports')
        .update({ status, resolution_note: note || null, handled_by: user?.id ?? null, handled_at: new Date().toISOString() })
        .eq('id', reportId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'reports'] }),
  });
}
