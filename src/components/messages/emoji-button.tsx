'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { CHAT_EMOJI, insertAt } from '@/lib/emoji';
import { cn } from '@/lib/utils';

/**
 * Emoji picker for the message box: a button that opens a small grid above the composer.
 * Picking an emoji inserts it at the cursor and returns focus to the message box.
 * Escape or clicking outside closes it.
 */
export function EmojiButton({
  textarea,
  value,
  onChange,
}: {
  textarea: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const firstEmoji = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    firstEmoji.current?.focus();
    function onDown(e: MouseEvent) {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  function pick(emoji: string) {
    const el = textarea.current;
    const { text, cursor } = insertAt(value, emoji, el?.selectionStart ?? value.length, el?.selectionEnd ?? value.length);
    onChange(text);
    setOpen(false);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(cursor, cursor);
    });
  }

  return (
    <div
      ref={wrap}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          setOpen(false);
          textarea.current?.focus();
        }
      }}
    >
      <button
        type="button"
        className="btn-ghost !px-3 !py-3"
        aria-label="Add emoji"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true">&#128578;</span>
      </button>
      {open && (
        <div
          id={panelId}
          role="group"
          aria-label="Emoji"
          className="absolute bottom-full left-0 z-20 mb-2 grid w-[17.5rem] grid-cols-7 gap-1 rounded-hex border border-ink-line bg-ink-soft p-2 shadow-lg"
        >
          {CHAT_EMOJI.map((e, i) => (
            <button
              key={e.emoji}
              ref={i === 0 ? firstEmoji : undefined}
              type="button"
              title={e.label}
              aria-label={e.label}
              onClick={() => pick(e.emoji)}
              className={cn('flex h-9 w-9 items-center justify-center rounded-lg text-xl hover:bg-ink-line/60')}
            >
              {e.emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
