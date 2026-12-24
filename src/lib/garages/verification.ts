'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Tables } from '@/types/database';
import type { DocumentKind, VerificationData } from '@/lib/validation/verification';
import { errorMessage } from '@/lib/utils';

export const VERIFICATION_BUCKET = 'garage-verification';
export type VerificationDocument = Tables<'garage_verification_documents'>;

export function useGarageVerification(garageId: string) {
  return useQuery({
    queryKey: ['garage_verification', garageId],
    queryFn: async () => {
      const supabase = createClient();
      const [verification, documents] = await Promise.all([
        supabase.from('garage_verifications').select('*').eq('garage_id', garageId).maybeSingle(),
        supabase.from('garage_verification_documents').select('*').eq('garage_id', garageId).order('created_at'),
      ]);
      if (verification.error) throw verification.error;
      if (documents.error) throw documents.error;
      return { verification: verification.data, documents: documents.data };
    },
  });
}

export function useAddVerificationDocument(garageId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ kind, file }: { kind: DocumentKind; file: File }) => {
      const supabase = createClient();
      const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase() : '';
      const path = `${garageId}/${crypto.randomUUID()}${ext}`;
      const up = await supabase.storage.from(VERIFICATION_BUCKET).upload(path, file);
      if (up.error) throw up.error;
      const { error } = await supabase
        .from('garage_verification_documents')
        .insert({ garage_id: garageId, kind, storage_path: path, file_name: file.name.slice(-200) });
      if (error) {
        await supabase.storage.from(VERIFICATION_BUCKET).remove([path]);
        throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['garage_verification', garageId] }),
  });
}

export function useRemoveVerificationDocument(garageId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (doc: VerificationDocument) => {
      const supabase = createClient();
      // File first: a leftover row can be removed again, a leftover file would be forgotten.
      const file = await supabase.storage.from(VERIFICATION_BUCKET).remove([doc.storage_path]);
      if (file.error) throw file.error;
      const { error } = await supabase.from('garage_verification_documents').delete().eq('id', doc.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['garage_verification', garageId] }),
  });
}

export function useSubmitVerification(garageId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (d: VerificationData) => {
      const { error } = await createClient().rpc('submit_garage_verification', {
        p_garage_id: garageId,
        p_business_type: d.businessType,
        p_cro_number: d.croNumber ?? undefined,
        p_business_name: d.businessName ?? undefined,
        p_vat_number: d.vatNumber ?? undefined,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['garage_verification', garageId] }),
  });
}

export function submitVerificationError(e: unknown): string {
  const m = errorMessage(e) ?? '';
  if (m.includes('DOCUMENTS_MISSING')) return 'Some documents are missing. Check the list above and try again.';
  if (m.includes('ALREADY_SUBMITTED')) return 'These documents are already with our team. Refresh the page to see where they are.';
  return 'Could not send your documents. Try again.';
}

/** Opens a private document in a new tab through a link that expires after a minute. */
export async function openPrivateDocument(bucket: string, path: string): Promise<boolean> {
  // Open the tab during the click, or pop-up blockers stop it once the link arrives.
  const tab = window.open('', '_blank');
  const { data, error } = await createClient().storage.from(bucket).createSignedUrl(path, 60);
  if (error || !tab) {
    tab?.close();
    return false;
  }
  tab.opener = null;
  tab.location.href = data.signedUrl;
  return true;
}
