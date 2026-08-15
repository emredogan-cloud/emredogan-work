import { z } from 'zod';

/**
 * Validated environment access — ROADMAP §P15.5.
 *
 * A missing key becomes a clear error at the point of use rather than an
 * `undefined` that travels three layers down and surfaces as a provider
 * rejecting an empty API key.
 *
 * Deliberately lazy rather than parsed at module load: the contact route is
 * the only consumer, and evaluating this at import time would make a build
 * fail on a machine that has never needed to send an email.
 */
const serverSchema = z.object({
  RESEND_API_KEY: z.string().min(1).optional(),
  CONTACT_TO_EMAIL: z.string().email().optional(),
  CONTACT_FROM_EMAIL: z.string().email().optional(),
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | null = null;

export function serverEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverSchema.safeParse({
    RESEND_API_KEY: process.env['RESEND_API_KEY'],
    CONTACT_TO_EMAIL: process.env['CONTACT_TO_EMAIL'],
    CONTACT_FROM_EMAIL: process.env['CONTACT_FROM_EMAIL'],
  });
  if (!parsed.success) {
    throw new Error(
      `Invalid server environment: ${parsed.error.issues.map((i) => i.path.join('.')).join(', ')}`,
    );
  }
  cached = parsed.data;
  return cached;
}

/** Is transactional email actually configured? The contact route degrades to
 *  a "mail me directly" response rather than a 500 when it is not. */
export function isMailConfigured(): boolean {
  const env = serverEnv();
  return Boolean(env.RESEND_API_KEY && env.CONTACT_TO_EMAIL && env.CONTACT_FROM_EMAIL);
}
