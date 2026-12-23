import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * The message of anything thrown. Supabase returns errors as plain objects
 * ({ message, code, … }), not Error instances, so `instanceof Error` misses them.
 */
export function errorMessage(error: unknown): string | null {
  if (error instanceof Error) return error.message;
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }
  return null;
}

/** The database refused because the garage isn't on Garix Pro (raised as PRO_REQUIRED). */
export function isProRequired(error: unknown): boolean {
  return errorMessage(error)?.includes('PRO_REQUIRED') ?? false;
}
