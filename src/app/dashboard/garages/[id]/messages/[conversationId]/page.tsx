'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { ConversationThread } from '@/components/messages/conversation-thread';

/** Space under the composer: the garage layout's 2rem bottom padding plus a small margin. */
const BOTTOM_GAP = 40;
/** Below this the chat scrolls with the page instead of shrinking further. */
const MIN_HEIGHT = 360;

/**
 * A conversation from the garage's side, inside the garage's pages (menu stays in view).
 * The chat takes exactly the window height left below where it starts — measured, because
 * the header, garage title and menu above it vary in height — so the message box and Send
 * button are always on screen.
 */
export default function GarageThreadPage() {
  const { id, conversationId } = useParams<{ id: string; conversationId: string }>();
  const box = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    function fit() {
      const el = box.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      setHeight(Math.max(MIN_HEIGHT, window.innerHeight - top - BOTTOM_GAP));
    }
    fit();
    window.addEventListener('resize', fit);
    const ro = new ResizeObserver(fit);
    ro.observe(document.body);
    return () => {
      window.removeEventListener('resize', fit);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={box} style={{ height: height ?? MIN_HEIGHT }}>
      <ConversationThread
        id={conversationId}
        backHref={`/dashboard/garages/${id}/messages`}
        backLabel="All messages"
        className="h-full"
      />
    </div>
  );
}
