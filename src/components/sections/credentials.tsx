import { ArrowUpRight, Target, ShieldCheck } from 'lucide-react';
import { getCredentialsByKind } from '@/data';
import { Container, Label, SectionTitle } from '@/components/layout/primitives';
import { Reveal } from '@/components/motion/reveal';

/**
 * Credentials — ROADMAP §1.3 and §P14.
 *
 * §1.3 makes this section mandatory. §P0 forbids inventing anything to fill
 * it. The research finding was unambiguous: no third-party certification is
 * held. Two AWS exams are planned, and the subject's own earlier site already
 * framed them correctly — as targets, explicitly "without claiming the cert is
 * already in hand".
 *
 * So the section is split, visibly and structurally, into two lists that can
 * never be mistaken for one another:
 *
 *   Verifiable      things a stranger can check right now — a live domain, a
 *                   production release build, a public repository. These are
 *                   the credentials this subject actually holds, and they are
 *                   stronger evidence than a PDF.
 *   In progress     exams with target windows, marked as targets, styled as
 *                   outlines rather than filled cards so the visual hierarchy
 *                   itself communicates "not yet".
 *
 * Making the distinction load-bearing in the layout — rather than a footnote —
 * is the honest way to satisfy a mandatory certificates section.
 */
export function Credentials() {
  const shipped = getCredentialsByKind('shipped');
  const targets = getCredentialsByKind('target');
  const earned = getCredentialsByKind('earned');

  return (
    <section
      id="credentials"
      aria-labelledby="credentials-heading"
      className="border-line bg-bg relative z-[var(--z-content)] border-t py-[var(--spacing-section)]"
    >
      <Container wide>
        <SectionTitle
          index="05"
          eyebrow="Evidence over paper"
          id="credentials-heading"
          title={
            <>
              What can be
              <br />
              <span className="text-signal">verified.</span>
            </>
          }
        />
        <p className="text-subtitle text-fg-muted mt-8 max-w-2xl">
          Production-grade work first, paper second. Everything in the first list can be checked by
          following the link. Everything in the second is an exam that has not been taken yet, and
          is labelled as such.
        </p>

        {/* ── Verifiable ───────────────────────────────────────────────── */}
        <div className="mt-16">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-signal h-4 w-4" aria-hidden="true" strokeWidth={2} />
            <h3 id="credentials-verifiable" className="label-mono text-fg">
              Verifiable now — {shipped.length}
            </h3>
          </div>

          <ul
            aria-labelledby="credentials-verifiable"
            className="border-line bg-line mt-6 grid gap-px border md:grid-cols-2"
          >
            {shipped.map((credential, i) => (
              <li key={credential.id} className="h-full">
                <Reveal delay={i * 0.05} className="h-full">
                  <div className="bg-bg flex h-full flex-col p-7">
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="font-display text-fg text-xl font-bold tracking-[-0.02em]">
                        {credential.title}
                      </h4>
                      <Label className="shrink-0 pt-1">{credential.date}</Label>
                    </div>
                    <p className="label-mono mt-2">{credential.issuer}</p>
                    <p className="text-small text-fg-muted mt-4 flex-1">{credential.detail}</p>
                    {credential.credentialId ? (
                      <p className="label-mono mt-3">Build {credential.credentialId}</p>
                    ) : null}
                    {credential.verifyUrl ? (
                      <a
                        href={credential.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group border-line text-fg-muted hover:border-signal hover:text-fg mt-5 inline-flex min-h-[44px] items-center gap-2 self-start border px-4 font-mono text-[0.6875rem] tracking-[0.14em] uppercase transition-colors"
                      >
                        Verify
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                          strokeWidth={2}
                        />
                        <span className="sr-only">{credential.title} (opens in a new tab)</span>
                      </a>
                    ) : null}
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        {/* Only rendered if a real certification is ever earned. Present so
            the section grows correctly rather than needing a rewrite. */}
        {earned.length > 0 ? (
          <div className="mt-16">
            <h3 id="credentials-earned" className="label-mono text-fg">
              Certifications held — {earned.length}
            </h3>
            <ul
              aria-labelledby="credentials-earned"
              className="border-line bg-line mt-6 grid gap-px border md:grid-cols-2"
            >
              {earned.map((credential) => (
                <li key={credential.id} className="bg-bg p-7">
                  <h4 className="font-display text-fg text-xl font-bold">{credential.title}</h4>
                  <p className="label-mono mt-2">
                    {credential.issuer} · {credential.date}
                  </p>
                  <p className="text-small text-fg-muted mt-3">{credential.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* ── Targets ──────────────────────────────────────────────────── */}
        <div className="mt-16">
          <div className="flex items-center gap-3">
            <Target className="text-fg-faint h-4 w-4" aria-hidden="true" strokeWidth={2} />
            <h3 id="credentials-targets" className="label-mono text-fg">
              Planned, not yet held — {targets.length}
            </h3>
          </div>

          <ul aria-labelledby="credentials-targets" className="mt-6 grid gap-4 md:grid-cols-2">
            {targets.map((credential, i) => (
              <li key={credential.id} className="h-full">
                <Reveal delay={i * 0.05} className="h-full">
                  {/* Dashed outline, no fill. The treatment is the message: this
                    is an outline of a credential, not one. */}
                  <div className="border-line flex h-full flex-col border-2 border-dashed p-7">
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="font-display text-fg-muted text-xl font-bold tracking-[-0.02em]">
                        {credential.title}
                      </h4>
                      <span className="border-line shrink-0 border px-2 py-1">
                        <Label>Target</Label>
                      </span>
                    </div>
                    <p className="label-mono mt-2">
                      {credential.issuer} · {credential.date}
                    </p>
                    <p className="text-small text-fg-faint mt-4 flex-1">{credential.detail}</p>
                    {credential.verifyUrl ? (
                      <a
                        href={credential.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-fg-faint decoration-line hover:text-fg mt-5 inline-flex min-h-[44px] items-center gap-2 self-start font-mono text-[0.6875rem] tracking-[0.14em] uppercase underline underline-offset-4 transition-colors"
                      >
                        About this exam
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : null}
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
