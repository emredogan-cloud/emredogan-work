import { capabilities, founder, principles, resolveStack } from '@/data';
import { Container, Label, SectionTitle } from '@/components/layout/primitives';
import { Reveal } from '@/components/motion/reveal';

/**
 * Approach — the founder's engineering identity (ROADMAP §P11.2).
 *
 * Deliberately not a biography. The evidence gathered in P0 showed that this
 * subject's distinguishing trait is a repeated architectural position, applied
 * consistently across eight unrelated products — so the section leads with the
 * position and lets the biography sit underneath it as supporting material.
 */
export function Approach() {
  return (
    <section
      id="approach"
      aria-labelledby="approach-heading"
      className="border-line bg-bg relative z-[var(--z-content)] border-t py-[var(--spacing-section)]"
    >
      <Container wide>
        <SectionTitle
          index="02"
          eyebrow="How the work is built"
          id="approach-heading"
          title={
            <>
              Models hallucinate.
              <br />
              <span className="text-signal">Types and tests don’t.</span>
            </>
          }
        />

        <div className="mt-14 grid gap-x-[var(--spacing-gutter)] gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <div className="flex flex-col gap-5">
                {founder.bio.map((paragraph, i) => (
                  <p key={i} className={i === 0 ? 'text-subtitle text-fg' : 'text-fg-muted'}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>
          </div>

          {/* The four principles, as an ordered list because they are a
              position taken in sequence, not a set of tags. */}
          <div className="lg:col-span-6 lg:col-start-7">
            <Label className="mb-6 block">Operating principles</Label>
            <ol className="flex flex-col">
              {principles.map((principle, i) => (
                <li key={principle.index}>
                  <Reveal delay={i * 0.07}>
                    <div className="group border-line hover:border-signal grid grid-cols-[auto_1fr] gap-x-6 border-t py-6 transition-colors">
                      <Label className="text-signal pt-1">{principle.index}</Label>
                      <div>
                        <h3 className="font-display text-fg text-xl font-bold tracking-[-0.02em]">
                          {principle.title}
                        </h3>
                        <p className="text-fg-muted mt-2">{principle.body}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Capability blocks. Each names the technologies it actually uses,
            resolved through the taxonomy so an unknown id cannot compile. */}
        <div className="border-line bg-line mt-20 grid gap-px border md:grid-cols-2">
          {capabilities.map((capability, i) => (
            <Reveal key={capability.title} delay={i * 0.06}>
              <div className="bg-bg flex h-full flex-col p-8">
                <h3 className="font-display text-fg text-2xl font-bold tracking-[-0.03em]">
                  {capability.title}
                </h3>
                <p className="text-fg-muted mt-4 flex-1">{capability.body}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {resolveStack(capability.tech).map((tech) => (
                    <li
                      key={tech.id}
                      className="border-line text-fg-faint border px-2.5 py-1 font-mono text-[0.6875rem] tracking-[0.1em] uppercase"
                    >
                      {tech.label}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
