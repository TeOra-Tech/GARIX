'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ConversationThread } from '@/components/messages/conversation-thread';
import { useConversation, useUserId } from '@/lib/messages/queries';

/**
 * A conversation from the customer's side. Garage owners (e.g. arriving from a notification
 * or email link) are taken to the same conversation inside their garage's pages, so the
 * garage menu stays on screen.
 */
export default function ThreadPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const userId = useUserId();
  const conversation = useConversation(id);
  const c = conversation.data;
  const garageSide = !!c && !!userId.data && c.customer_id !== userId.data;

  useEffect(() => {
    if (garageSide && c) router.replace(`/dashboard/garages/${c.garage_id}/messages/${id}`);
  }, [garageSide, c, id, router]);

  if (garageSide) return null;
  return (
    <ConversationThread
      id={id}
      backHref="/dashboard/messages"
      backLabel="Messages"
      fillViewport
      className="mx-auto w-full max-w-3xl flex-1 px-4 py-6"
    />
  );
}
