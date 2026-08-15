import { skillGroups } from '@/data';
import { Container, SectionTitle } from '@/components/layout/primitives';
import { Reveal } from '@/components/motion/reveal';

/**
 * Stack — ROADMAP §P11.4.
 *
 * Deliberately no percentage rings, radar charts or animated counters. A
 * numeric skill claim ("React 87%") means nothing, cannot be sourced, and is a
 * screen-reader and reduced-motion liability on top of being untrue. Each
 * entry instead carries a short note saying *how* the technology is used,
 * which is both verifiable and more useful to a reader who knows the domain.
 */
export function Stack() {
  return (
    <section
      id="stack"
      aria-labelledby="stack-heading"
      className="border-line bg-bg relative z-[var(--z-content)] border-t py-[var(--spacing-section)]"
    >
      <Container wide>
        <SectionTitle
          index="04"
          eyebrow="What is actually in the repositories"
          id="stack-heading"
          title={
            <>
              The
              <br />
              <span className="text-signal">stack.</span>
            </>
          }
        />
        <p className="text-subtitle text-fg-muted mt-8 max-w-2xl">
          No percentages, no proficiency bars. Each entry says how the technology is used, so the
          claim can be checked against the code.
        </p>

        <div className="mt-16 flex flex-col">
          {skillGroups.map((group, i) => (
            <Reveal key={group.category} delay={i * 0.05}>
              <div className="border-line grid gap-x-10 gap-y-6 border-t py-10 lg:grid-cols-[18rem_1fr]">
                <div>
                  <h3 className="font-display text-fg text-2xl font-bold tracking-[-0.03em]">
                    {group.category}
                  </h3>
                  <p className="text-small text-fg-faint mt-2">{group.caption}</p>
                </div>
                <ul className="bg-line grid gap-px self-start sm:grid-cols-2 xl:grid-cols-4">
                  {group.skills.map((skill) => (
                    <li key={skill.label} className="bg-bg px-4 py-4">
                      <p className="font-display text-fg font-semibold">{skill.label}</p>
                      <p className="label-mono mt-1.5 tracking-[0.06em] normal-case">
                        {skill.note}
                      </p>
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
