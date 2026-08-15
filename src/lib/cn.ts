import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Conditional class names with Tailwind conflict resolution.
 *
 * `clsx` handles the conditionals; `twMerge` resolves the conflicts that
 * arise when a variant and an override both set the same property — without
 * it, `cn('p-2', 'p-4')` emits both and the winner depends on stylesheet
 * order rather than call order.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
