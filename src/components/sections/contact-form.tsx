'use client';

import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { contactSchema, flattenContactErrors, type ContactFieldErrors } from '@/lib/schemas';
import { Label } from '@/components/layout/primitives';
import { cn } from '@/lib/cn';

/**
 * Contact form — ROADMAP §P15.1 and §P15.4.
 *
 * The state machine is explicit (idle → submitting → success | error) because
 * each state has a designed appearance and a different accessibility
 * obligation: errors announce assertively via role="alert", success announces
 * politely via aria-live, and focus moves to the first invalid field so a
 * keyboard user is not left hunting for what went wrong.
 *
 * Brutalist form treatment happens to be excellent for accessibility — heavy
 * borders and hard focus states are exactly what the direction wants and
 * exactly what a low-vision user needs.
 */

type FormState = 'idle' | 'submitting' | 'success' | 'error';

/**
 * Read a text field out of FormData.
 *
 * `FormData.get()` is typed `string | File | null`. Passing that through
 * `String()` would turn an unexpected File into the literal text
 * "[object File]" and send it as the message body, so a non-string is treated
 * as absent instead.
 */
function readField(data: FormData, key: string): string {
  const value = data.get(key);
  return typeof value === 'string' ? value : '';
}

export function ContactForm() {
  const [state, setState] = useState<FormState>('idle');
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const mountedAt = useRef<number>(0);

  // Recorded on mount so the server can reject submissions that arrive faster
  // than a human could plausibly produce them (R17).
  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: readField(data, 'name'),
      email: readField(data, 'email'),
      message: readField(data, 'message'),
      company: readField(data, 'company'),
      elapsed: Date.now() - mountedAt.current,
    };

    // Client-side parse for fast feedback. The server re-validates
    // independently — this is a convenience, never the authority.
    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const errors = flattenContactErrors(parsed.error);
      setFieldErrors(errors);
      setState('error');
      const firstInvalid = Object.keys(errors)[0];
      if (firstInvalid) {
        form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      }
      return;
    }

    setFieldErrors({});
    setState('submitting');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await response.json()) as {
        ok: boolean;
        error?: string;
        fields?: ContactFieldErrors;
      };

      if (!response.ok || !body.ok) {
        setFieldErrors(body.fields ?? {});
        setFormError(body.error ?? 'Something went wrong. Please email me directly.');
        setState('error');
        return;
      }

      form.reset();
      setState('success');
    } catch {
      setFormError('The network dropped that request. Please email me directly.');
      setState('error');
    }
  }

  if (state === 'success') {
    return (
      <div aria-live="polite" className="border-signal flex flex-col items-start border-[3px] p-8">
        <Label className="text-signal">Message sent</Label>
        <p className="font-display text-fg mt-4 text-3xl font-black tracking-[-0.04em]">
          That arrived.
        </p>
        <p className="text-fg-muted mt-4">
          You’ll get a reply within a day or two. In the meantime, the source for most of the work
          on this page is public — the repositories are linked in each chapter.
        </p>
        <button
          type="button"
          onClick={() => setState('idle')}
          className="border-line text-fg-muted hover:border-signal hover:text-fg mt-7 min-h-[44px] border px-5 font-mono text-[0.6875rem] tracking-[0.14em] uppercase transition-colors"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        void onSubmit(event);
      }}
      noValidate
      className="flex flex-col gap-6"
    >
      {/* Honeypot. Hidden from people, present for bots. Not `display:none` on
          a labelled field a screen reader would announce — it is off-screen,
          aria-hidden and excluded from the tab order. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company">Company (leave this empty)</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Field
        id="name"
        label="Name"
        type="text"
        autoComplete="name"
        error={fieldErrors.name}
        disabled={state === 'submitting'}
      />
      <Field
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={fieldErrors.email}
        disabled={state === 'submitting'}
      />
      <Field
        id="message"
        label="Message"
        type="textarea"
        autoComplete="off"
        error={fieldErrors.message}
        disabled={state === 'submitting'}
      />

      {formError ? (
        <p
          role="alert"
          className="border-signal bg-bg-raised text-small text-fg border-l-[3px] px-4 py-3"
        >
          {formError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={state === 'submitting'}
        className="group border-fg bg-fg text-bg hover:border-signal hover:bg-signal hover:text-paper flex min-h-[56px] items-center justify-center gap-3 border-[3px] px-8 font-mono text-xs tracking-[0.14em] uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-60"
      >
        {state === 'submitting' ? 'Sending…' : 'Send message'}
        <Send
          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
          aria-hidden="true"
          strokeWidth={2.5}
        />
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  type,
  autoComplete,
  error,
  disabled,
}: {
  readonly id: 'name' | 'email' | 'message';
  readonly label: string;
  readonly type: 'text' | 'email' | 'textarea';
  readonly autoComplete: string;
  readonly error?: string | undefined;
  readonly disabled: boolean;
}) {
  const errorId = `${id}-error`;
  const shared = cn(
    'w-full border-2 bg-transparent px-4 py-3.5 text-fg outline-none transition-colors',
    'placeholder:text-fg-faint focus-visible:border-signal',
    error ? 'border-signal' : 'border-line hover:border-line-strong',
  );

  return (
    <div className="flex flex-col gap-2">
      {/* A real <label>, always. Placeholder-as-label fails WCAG 1.3.5 and
          disappears the moment someone starts typing. */}
      <label htmlFor={id}>
        <Label>{label}</Label>
      </label>
      {type === 'textarea' ? (
        <textarea
          id={id}
          name={id}
          rows={6}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(shared, 'resize-y')}
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={shared}
        />
      )}
      {error ? (
        <p id={errorId} className="text-signal font-mono text-[0.75rem]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
