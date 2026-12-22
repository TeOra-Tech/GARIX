/**
 * Emoji for the chat composer (website and app — copied to mobile/src/shared by
 * `npm run sync-shared`). A short, friendly set for customer ↔ garage conversations;
 * phone keyboards still offer every emoji.
 */
export const CHAT_EMOJI: readonly { emoji: string; label: string }[] = [
  { emoji: '😀', label: 'Smiling face' },
  { emoji: '🙂', label: 'Slightly smiling face' },
  { emoji: '😊', label: 'Smiling face with smiling eyes' },
  { emoji: '😂', label: 'Face with tears of joy' },
  { emoji: '😉', label: 'Winking face' },
  { emoji: '😍', label: 'Smiling face with heart-eyes' },
  { emoji: '🤔', label: 'Thinking face' },
  { emoji: '😅', label: 'Grinning face with sweat' },
  { emoji: '😬', label: 'Grimacing face' },
  { emoji: '😟', label: 'Worried face' },
  { emoji: '😢', label: 'Crying face' },
  { emoji: '😮', label: 'Face with open mouth' },
  { emoji: '👍', label: 'Thumbs up' },
  { emoji: '👎', label: 'Thumbs down' },
  { emoji: '👌', label: 'OK hand' },
  { emoji: '👏', label: 'Clapping hands' },
  { emoji: '🙏', label: 'Folded hands' },
  { emoji: '🤝', label: 'Handshake' },
  { emoji: '👋', label: 'Waving hand' },
  { emoji: '💪', label: 'Flexed biceps' },
  { emoji: '✅', label: 'Check mark' },
  { emoji: '❌', label: 'Cross mark' },
  { emoji: '⚠️', label: 'Warning' },
  { emoji: '❓', label: 'Question mark' },
  { emoji: '❤️', label: 'Red heart' },
  { emoji: '⭐', label: 'Star' },
  { emoji: '🎉', label: 'Party popper' },
  { emoji: '🔥', label: 'Fire' },
  { emoji: '🚗', label: 'Car' },
  { emoji: '🚙', label: 'SUV' },
  { emoji: '🛞', label: 'Wheel' },
  { emoji: '🔧', label: 'Spanner' },
  { emoji: '🔩', label: 'Nut and bolt' },
  { emoji: '🛠️', label: 'Hammer and spanner' },
  { emoji: '🔋', label: 'Battery' },
  { emoji: '⛽', label: 'Fuel pump' },
  { emoji: '📅', label: 'Calendar' },
  { emoji: '⏰', label: 'Alarm clock' },
  { emoji: '📍', label: 'Location pin' },
  { emoji: '📞', label: 'Phone' },
  { emoji: '📷', label: 'Camera' },
  { emoji: '💶', label: 'Euro banknote' },
];

/**
 * Insert `emoji` into `text` at the cursor (`start`–`end` selection, replaced if any).
 * Returns the new text and where the cursor should go next. Falls back to the end.
 */
export function insertAt(
  text: string,
  emoji: string,
  start: number = text.length,
  end: number = start,
): { text: string; cursor: number } {
  const s = Math.max(0, Math.min(start, text.length));
  const e = Math.max(s, Math.min(end, text.length));
  return { text: text.slice(0, s) + emoji + text.slice(e), cursor: s + emoji.length };
}
