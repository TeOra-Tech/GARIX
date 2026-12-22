import { describe, expect, it } from 'vitest';
import { CHAT_EMOJI, insertAt } from '@/lib/emoji';

describe('insertAt', () => {
  it('appends at the end by default', () => {
    expect(insertAt('Thanks', ' 👍')).toEqual({ text: 'Thanks 👍', cursor: 9 });
  });
  it('inserts at the cursor', () => {
    expect(insertAt('See you', '🙂 ', 0)).toEqual({ text: '🙂 See you', cursor: 3 });
  });
  it('replaces a selection', () => {
    expect(insertAt('I am happy', '😀', 5, 10)).toEqual({ text: 'I am 😀', cursor: 7 });
  });
  it('clamps an out-of-range cursor', () => {
    expect(insertAt('Hi', '👋', 50).text).toBe('Hi👋');
  });
});

describe('CHAT_EMOJI', () => {
  it('has unique emoji, each labelled', () => {
    const set = new Set(CHAT_EMOJI.map((e) => e.emoji));
    expect(set.size).toBe(CHAT_EMOJI.length);
    expect(CHAT_EMOJI.every((e) => e.label.length > 0)).toBe(true);
  });
});
