'use client';

import { useParams } from 'next/navigation';
import { ConversationThread } from '@/components/messages/conversation-thread';

/** A conversation from the garage's side, inside the garage's pages (menu stays in view). */
export default function GarageThreadPage() {
  const { id, conversationId } = useParams<{ id: string; conversationId: string }>();
  return (
    <ConversationThread
      id={conversationId}
      backHref={`/dashboard/garages/${id}/messages`}
      backLabel="All messages"
      // The page scrolls under the header, garage title and menu; keep the composer on screen.
      className="h-[calc(100dvh-13rem)] min-h-[26rem] pt-8"
    />
  );
}
