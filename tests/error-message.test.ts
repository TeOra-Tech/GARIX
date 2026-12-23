import { describe, expect, it } from 'vitest';
import { errorMessage, isProRequired } from '@/lib/utils';

describe('errorMessage', () => {
  it('reads Error instances', () => expect(errorMessage(new Error('boom'))).toBe('boom'));
  it('reads Supabase plain-object errors', () =>
    expect(errorMessage({ message: 'PRO_REQUIRED', code: 'P0001', details: null, hint: null })).toBe('PRO_REQUIRED'));
  it('returns null for anything else', () => {
    expect(errorMessage(null)).toBeNull();
    expect(errorMessage('text')).toBeNull();
    expect(errorMessage({ message: 42 })).toBeNull();
  });
});

describe('isProRequired', () => {
  it('spots the Pro gate in both shapes', () => {
    expect(isProRequired({ message: 'PRO_REQUIRED', code: 'P0001' })).toBe(true);
    expect(isProRequired(new Error('PRO_REQUIRED'))).toBe(true);
    expect(isProRequired({ message: 'FORBIDDEN' })).toBe(false);
  });
});
