import { getSortedTimeline } from '@/data';
import { Container, SectionTitle } from '@/components/layout/primitives';
import { Reveal } from '@/components/motion/reveal';

/**
 * Trajectory — ROADMAP §P11.3.
 *
 * A semantic <ol> with machine-readable <time datetime>, because this is a
 * chronology and assistive technology should be able to read it as one. The
 * connector line is decorative and aria-hidden; the ordering is carried by the
 * list itself, not by the visual.
 *
 * Every period here comes from `git log --reverse` on the corresponding
 * repository, so the dates are observed rather than remembered.
 */
export function Trajectory() {
  const entries = getSortedTimeline();

  return (
    <section
      id="trajectory"
      aria-labelledby="trajectory-heading"
      className="border-line bg-bg relative z-[var(--z-content)] border-t py-[var(--spacing-section)]"
    >
      <Container wide>
        <SectionTitle
          index="03"
          eyebrow="February — August 2026"
          id="trajectory-heading"
          title={
            <>
              Six months,
              <br />
              <span className="text-signal">five systems.</span>
            </>
          }
        />
        <p className="text-subtitle text-fg-muted mt-8 max-w-2xl">
          Dates are taken from commit history, not memory. Each entry links to work that can be
          inspected.
        </p>

        <ol className="relative mt-16">
          {/* Decorative spine. */}
          <span
            aria-hidden="true"
            className="bg-line absolute top-2 left-0 hidden h-full w-px md:block"
          />
          {entries.map((entry, i) => (
            <li key={entry.id}>
              <Reveal delay={i * 0.05}>
                <div className="border-line relative grid gap-x-10 gap-y-3 border-t py-8 md:grid-cols-[14rem_1fr] md:pl-10">
                  <span
                    aria-hidden="true"
                    className="bg-signal absolute top-8 left-0 hidden h-2.5 w-2.5 -translate-x-[4px] md:block"
                  />
                  <div>
                    <time dateTime={entry.start} className="label-mono text-signal block">
                      {entry.period}
                    </time>
                    <p className="label-mono mt-2">{entry.context}</p>
                  </div>
                  <div>
                    <h3 className="font-display text-fg text-2xl font-bold tracking-[-0.03em] md:text-3xl">
                      {entry.title}
                    </h3>
                    <p className="text-fg-muted mt-3 max-w-2xl">{entry.body}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {entry.evidence.map((item) => (
                        <li key={item} className="label-mono border-line border px-2.5 py-1">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
