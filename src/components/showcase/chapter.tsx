'use client';

import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/types/content';
import { resolveStack } from '@/data';
import { Container, Label } from '@/components/layout/primitives';
import { Reveal, TextReveal } from '@/components/motion/reveal';
import { useSceneRegistration } from './use-scene-registration';
import { cn } from '@/lib/cn';

/**
 * The chapter framework — ROADMAP §P12.1.
 *
 * Eight chapters are eight configurations of this component, not eight bespoke
 * implementations. Each supplies its own scene, accent and narrative; the
 * scaffold supplies the choreography, the layout rhythm and the accessibility
 * guarantees.
 *
 * The layout is two bands, and the split is what makes the showcase work:
 *
 *   STAGE   A tall, deliberately transparent band. The shared fixed canvas is
 *           behind the whole page, so "transparent" is how a scene becomes
 *           visible at all. Only the project title and hook sit here, on the
 *           left, where the stage's scrim guarantees contrast.
 *   DETAIL  An opaque block carrying everything a technical reader came for.
 *           Opaque because four paragraphs of architecture over a moving
 *           particle field is unreadable, and dimming the scene enough to fix
 *           that would mean there was no point rendering it.
 *
 * Alternating the two also gives the section its rhythm: scene, detail, scene,
 * detail — rather than eight simultaneous peaks (§P13.2).
 *
 * §P12.4 shapes everything else: all meaning lives in real, focusable DOM. The
 * canvas is decorative and aria-hidden, so the showcase is fully comprehensible
 * by screen reader alone and survives with JavaScript disabled. The 3D
 * expresses the argument; it never carries it.
 */

const STATUS_LABEL: Record<Project['status'], string> = {
  live: 'Live in production',
  released: 'Released',
  'release-candidate': 'Release candidate',
  'in-development': 'In development',
  research: 'Research & architecture',
};

export function Chapter({ project, index }: { readonly project: Project; readonly index: number }) {
  const ref = useSceneRegistration({
    scene: project.chapter.scene,
    accent: project.chapter.accent,
    weight: project.chapter.weight,
  });

  const stack = resolveStack(project.stack);
  const isFlagship = project.chapter.weight === 'flagship';

  return (
    <article
      ref={ref}
      id={`project-${project.slug}`}
      aria-labelledby={`project-${project.slug}-title`}
      className="relative"
      style={{ scrollMarginTop: '6rem' }}
    >
      {/* ── STAGE ─────────────────────────────────────────────────────────
          No background. The shared canvas shows through here and nowhere
          else in this chapter. Flagships get a taller stage — pacing is a
          design decision, not an oversight. */}
      <div
        className={cn('relative flex items-center', isFlagship ? 'min-h-[78vh]' : 'min-h-[58vh]')}
      >
        <Container wide>
          <div className="max-w-2xl">
            <Reveal>
              <div className="flex items-center gap-4">
                <span
                  className="font-mono text-sm font-bold tracking-[0.14em]"
                  style={{ color: project.chapter.accent }}
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="bg-line h-px w-16" />
                <Label>{project.year}</Label>
                <Label>{project.role}</Label>
              </div>
            </Reveal>

            <h3 id={`project-${project.slug}-title`} className="mt-6">
              <TextReveal className="display-md text-fg">{project.name}</TextReveal>
            </h3>

            <Reveal delay={0.12}>
              <p className="text-subtitle text-fg-muted mt-6">{project.tagline}</p>
            </Reveal>

            <Reveal delay={0.2}>
              <p
                className="text-body text-fg mt-8 border-l-2 pl-5"
                style={{ borderColor: project.chapter.accent }}
              >
                {project.narrativeHook}
              </p>
            </Reveal>

            <Reveal delay={0.28}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <span
                  className="flex items-center gap-2 border px-3 py-1.5"
                  style={{ borderColor: project.chapter.accent }}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5"
                    style={{ backgroundColor: project.chapter.accent }}
                  />
                  <Label style={{ color: project.chapter.accent }}>
                    {STATUS_LABEL[project.status]}
                  </Label>
                </span>
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group border-line text-fg-muted hover:border-signal hover:text-fg flex min-h-[44px] items-center gap-2 border px-5 font-mono text-[0.6875rem] tracking-[0.14em] uppercase transition-colors"
                  >
                    {link.label}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                      strokeWidth={2}
                    />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ))}
              </div>
            </Reveal>
          </div>
        </Container>
      </div>

      {/* ── DETAIL ────────────────────────────────────────────────────────
          Opaque. Everything below is dense technical copy and has to be
          read, not admired. */}
      <div className="border-line bg-bg relative border-y py-[var(--spacing-chapter)]">
        <Container wide>
          <div className="grid gap-x-[var(--spacing-gutter)] gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Label className="mb-6 block">The four beats</Label>
              <dl className="flex flex-col">
                {(
                  [
                    ['Problem', project.beats.problem],
                    ['Architecture', project.beats.architecture],
                    ['Innovation', project.beats.innovation],
                    ['Outcome', project.beats.outcome],
                  ] as const
                ).map(([term, description]) => (
                  <Reveal key={term}>
                    <div className="border-line border-t py-5 first:border-t-0 first:pt-0">
                      <dt className="label-mono mb-2" style={{ color: project.chapter.accent }}>
                        {term}
                      </dt>
                      <dd className="text-fg-muted">{description}</dd>
                    </div>
                  </Reveal>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5">
              {/* The honest status line. This is where a portfolio usually
                  overstates; the copy here was written from what was
                  verifiable at build time, and says so when something is
                  not public. */}
              <Reveal>
                <p className="border-line text-small text-fg-faint border-l-2 pl-4">
                  {project.statusNote}
                </p>
              </Reveal>

              {/* Metrics — counted from the repository, not estimated. */}
              <Reveal delay={0.08}>
                <dl className="border-line bg-line mt-8 grid grid-cols-2 gap-px border">
                  {project.metrics.map((metric) => (
                    <div key={metric.label} className="bg-bg px-4 py-5">
                      <dd
                        className="font-display text-2xl font-black tracking-[-0.04em]"
                        style={{ color: project.chapter.accent }}
                      >
                        {metric.value}
                      </dd>
                      <dt className="label-mono mt-1.5">{metric.label}</dt>
                    </div>
                  ))}
                </dl>
              </Reveal>

              <Reveal delay={0.14}>
                <ul className="mt-8 flex flex-col gap-3">
                  {project.highlights.map((highlight) => (
                    <li key={highlight} className="text-small text-fg-muted flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[0.55em] h-1 w-3 shrink-0"
                        style={{ backgroundColor: project.chapter.accent }}
                      />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal delay={0.2}>
                <ul
                  className="mt-8 flex flex-wrap gap-2"
                  aria-label={`${project.name} technologies`}
                >
                  {stack.map((tech) => (
                    <li
                      key={tech.id}
                      className="border-line text-fg-faint border px-2.5 py-1 font-mono text-[0.6875rem] tracking-[0.1em] uppercase"
                    >
                      {tech.label}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </Container>
      </div>
    </article>
  );
}
