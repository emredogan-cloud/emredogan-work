import { NextResponse } from 'next/server';
import { contactSchema, flattenContactErrors, MIN_SUBMIT_MS } from '@/lib/schemas';
import { isMailConfigured, serverEnv } from '@/lib/env';
import { clientKey, rateLimit } from '@/lib/rate-limit';

/**
 * Contact endpoint — ROADMAP §P15.3, risk R17.
 *
 * Node runtime, not Edge: the mail provider SDK path and the rate limiter both
 * want a normal Node environment, and this endpoint is far too low-traffic for
 * edge latency to matter.
 *
 * Defence in depth, cheapest check first, so an abusive request costs as
 * little as possible:
 *   1. rate limit      — rejected before the body is even read
 *   2. honeypot        — dropped silently, so bots learn nothing
 *   3. time-to-submit  — a human cannot complete this form in three seconds
 *   4. zod parse       — the authority, independent of any client validation
 *   5. provider send   — errors are logged server-side and never echoed back
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<NextResponse> {
  // 1 — rate limit before doing any work.
  const limit = rateLimit(clientKey(request.headers));
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: 'Too many messages from this address. Please try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Malformed request.' }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(payload);

  // 2 — honeypot. A filled hidden field means a bot. Return the success shape
  // so it cannot distinguish rejection from delivery and retune itself.
  if (parsed.success && parsed.data.company) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Some fields need attention.',
        fields: flattenContactErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  // 3 — time-to-submit floor.
  if (typeof parsed.data.elapsed === 'number' && parsed.data.elapsed < MIN_SUBMIT_MS) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const { name, email, message } = parsed.data;

  // 5 — deliver. If no provider is configured the endpoint says so plainly
  // rather than pretending to have sent something into a void.
  if (!isMailConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'The contact form is not connected to a mail provider yet. Please email me directly — the address is next to this form.',
      },
      { status: 503 },
    );
  }

  const env = serverEnv();

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY!}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL!,
        to: [env.CONTACT_TO_EMAIL!],
        // Reply-To rather than From: sending as the visitor would fail SPF
        // and land the whole domain in spam, but replying should still go to
        // them rather than to the site's own sender address.
        reply_to: email,
        subject: `emredogan.work — message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      }),
    });

    if (!response.ok) {
      // The provider's response body can contain key fragments and internal
      // detail. It is logged, never returned (§P15.3).
      console.error('[contact] provider rejected send', response.status);
      return NextResponse.json(
        { ok: false, error: 'That message could not be delivered. Please email me directly.' },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error('[contact] send failed', error);
    return NextResponse.json(
      { ok: false, error: 'That message could not be delivered. Please email me directly.' },
      { status: 502 },
    );
  }
}

/** Anything other than POST is a mistake or a probe. */
export function GET(): NextResponse {
  return NextResponse.json({ ok: false, error: 'Method not allowed.' }, { status: 405 });
}
