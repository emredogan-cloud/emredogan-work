import { describe, expect, it } from 'vitest';
import { cn } from '@/lib/cn';

describe('cn', () => {
  it('joins class names', () => {
    expect(cn('a', 'b')).toBe('a b');
  });

  it('drops falsy values', () => {
    expect(cn('a', false && 'b', undefined, null, 'c')).toBe('a c');
  });

  it('resolves conflicting Tailwind utilities in call order', () => {
    // Without tailwind-merge both survive and the winner depends on stylesheet
    // order rather than the caller's intent — which is the whole reason this
    // helper exists instead of clsx alone.
    expect(cn('p-2', 'p-4')).toBe('p-4');
    expect(cn('text-fg', 'text-signal')).toBe('text-signal');
  });

  it('keeps non-conflicting utilities', () => {
    expect(cn('px-2', 'py-4')).toBe('px-2 py-4');
  });
});
