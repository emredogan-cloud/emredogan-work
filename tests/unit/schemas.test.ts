import { describe, expect, it } from 'vitest';
import { contactSchema, flattenContactErrors, MIN_SUBMIT_MS } from '@/lib/schemas';
import { rateLimit, clientKey } from '@/lib/rate-limit';

describe('contactSchema', () => {
  const valid = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    message: 'I would like to talk about a serverless cost-analysis project.',
  };

  it('accepts a well-formed submission', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  it('trims whitespace', () => {
    const parsed = contactSchema.parse({ ...valid, name: '  Ada Lovelace  ' });
    expect(parsed.name).toBe('Ada Lovelace');
  });

  it.each([
    ['name too short', { ...valid, name: 'A' }],
    ['bad email', { ...valid, email: 'not-an-email' }],
    ['message too short', { ...valid, message: 'hi' }],
    ['honeypot filled', { ...valid, company: 'spam corp' }],
  ])('rejects %s', (_label, input) => {
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  it('produces one readable error per field', () => {
    const result = contactSchema.safeParse({ name: '', email: 'x', message: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = flattenContactErrors(result.error);
      expect(Object.keys(errors).sort()).toEqual(['email', 'message', 'name']);
      expect(errors.email).toMatch(/email/i);
    }
  });

  it('sets a plausible minimum submit time', () => {
    expect(MIN_SUBMIT_MS).toBeGreaterThanOrEqual(1000);
  });
});

describe('rateLimit', () => {
  it('allows the first five requests and blocks the sixth', () => {
    const key = `test-${Math.random()}`;
    const now = 1_000_000;
    for (let i = 0; i < 5; i += 1) {
      expect(rateLimit(key, now).ok, `request ${i + 1} should pass`).toBe(true);
    }
    const blocked = rateLimit(key, now);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThan(0);
  });

  it('resets after the window elapses', () => {
    const key = `test-${Math.random()}`;
    const now = 2_000_000;
    for (let i = 0; i < 6; i += 1) rateLimit(key, now);
    expect(rateLimit(key, now).ok).toBe(false);
    // Ten minutes and one millisecond later.
    expect(rateLimit(key, now + 10 * 60 * 1000 + 1).ok).toBe(true);
  });

  it('keeps separate buckets per client', () => {
    const now = 3_000_000;
    for (let i = 0; i < 6; i += 1) rateLimit('client-a', now);
    expect(rateLimit('client-a', now).ok).toBe(false);
    expect(rateLimit('client-b', now).ok).toBe(true);
  });
});

describe('clientKey', () => {
  it('takes the left-most forwarded address', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.9, 70.41.3.18' });
    expect(clientKey(headers)).toBe('203.0.113.9');
  });

  it('degrades to a shared bucket rather than no limiting', () => {
    expect(clientKey(new Headers())).toBe('unknown-client');
  });
});
