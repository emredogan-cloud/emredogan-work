import { z } from 'zod';

/**
 * One schema, used by both the client and the server (ROADMAP §P15.2).
 *
 * The client copy exists to give fast, friendly feedback. The server copy is
 * the authority — it re-parses every field independently, because a client
 * that validated correctly and a client that lied are indistinguishable from
 * the server's point of view.
 */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(80, 'That name is longer than this form supports.'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter an email address so a reply can reach you.')
    .max(160)
    .email('That does not look like an email address.'),
  message: z
    .string()
    .trim()
    .min(20, 'A little more detail would help — at least 20 characters.')
    .max(4000, 'That message is longer than this form accepts.'),

  /** Honeypot. Hidden from humans, irresistible to naive bots (R17). A
   *  submission with anything here is dropped without an error, so the bot
   *  cannot learn what gave it away. */
  company: z.string().max(0).optional().or(z.literal('')),

  /** Milliseconds since the form was rendered. A genuine person cannot read,
   *  understand and complete this form in under three seconds. */
  elapsed: z.coerce.number().int().nonnegative().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** Minimum plausible time-to-submit, in milliseconds. */
export const MIN_SUBMIT_MS = 3000;

/** Field-level errors in the shape the form component consumes. */
export type ContactFieldErrors = Partial<Record<keyof ContactInput, string>>;

export function flattenContactErrors(error: z.ZodError): ContactFieldErrors {
  const result: ContactFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !(key in result)) {
      result[key as keyof ContactInput] = issue.message;
    }
  }
  return result;
}
