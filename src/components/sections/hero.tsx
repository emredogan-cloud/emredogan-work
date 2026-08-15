'use client';

import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { founder, getPortfolioStats, socials } from '@/data';
import { Reveal, TextReveal } from '@/components/motion/reveal';
import { Container, Label } from '@/components/layout/primitives';
import { useScrollTo } from '@/providers/lenis';
import { useSceneRegistration } from '@/components/showcase/use-scene-registration';

/**
 * Hero — ROADMAP §P11.1.
 *
 * The one <h1> on the page. Text sits above the canvas, but never *over* the
 * bright centre of it: the composition places the headline in the left column
 * and the object to the right, so the 4.5:1 contrast requirement is met by
 * layout rather than by a scrim that would mute the whole scene.
 */
export function Hero() {
  const stats = getPortfolioStats();
  const scrollTo = useScrollTo();

  // The hero does not own a canvas — it asks the global stage to show the hero
  // scene while it is on screen. Every section works this way, which is what
  // keeps the live WebGL context count at exactly one (R3).
  const sectionRef = useSceneRegistration({
    scene: 'hero',
    accent: '#ff3b00',
    weight: 'hero',
  });

  return (
    <section
      ref={sectionRef}
      id="index"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] flex-col justify-center pt-28"
    >
      <Container wide className="relative z-[var(--z-content)]">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal immediate delay={0.15}>
              <div className="mb-7 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="border-line flex items-center gap-2.5 border px-3 py-1.5">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="bg-signal absolute inline-flex h-full w-full animate-ping opacity-70" />
                    <span className="bg-signal relative inline-flex h-1.5 w-1.5" />
                  </span>
                  <Label className="text-fg-muted">{founder.availability}</Label>
                </span>
                <Label>
                  {founder.location} · {founder.timezone}
                </Label>
              </div>
            </Reveal>

            <h1 id="hero-heading" className="display-lg text-fg">
              <TextReveal delay={0.3}>
                <span className="block">EMRE</span>
                <span className="block">
                  DOĞAN<span className="text-signal">.</span>
                </span>
              </TextReveal>
            </h1>

            <Reveal immediate delay={0.75} className="mt-8 max-w-xl">
              <p className="text-subtitle text-fg-muted">{founder.intro}</p>
            </Reveal>

            <Reveal immediate delay={0.95}>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <a
                  href="#work"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#work');
                  }}
                  className="group border-fg bg-fg text-bg hover:border-signal hover:bg-signal hover:text-paper flex min-h-[56px] items-center gap-3 border-[3px] px-7 font-mono text-xs tracking-[0.14em] uppercase transition-colors"
                >
                  See the work
                  <ArrowDown
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1"
                    aria-hidden="true"
                    strokeWidth={2.5}
                  />
                </a>
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    {...(social.href.startsWith('http')
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                    className="group border-line text-fg-muted hover:border-signal hover:text-fg flex min-h-[56px] items-center gap-2 border px-6 font-mono text-xs tracking-[0.14em] uppercase transition-colors"
                  >
                    {social.label}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                      strokeWidth={2}
                    />
                  </a>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </Container>

      {/* Instrumentation strip — the counters are computed from the data layer
          (see getPortfolioStats), never typed in, so they cannot drift away
          from the projects they summarise. */}
      <Container wide className="relative z-[var(--z-content)] mt-16 lg:mt-24">
        <Reveal immediate delay={1.15}>
          <dl className="border-line grid grid-cols-2 border-t md:grid-cols-4">
            {[
              { value: String(stats.projects), label: 'Projects documented' },
              { value: String(stats.live), label: 'Live in production' },
              { value: `${stats.commits.toLocaleString('en-US')}+`, label: 'Commits, 2026' },
              { value: String(stats.technologies), label: 'Technologies in use' },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className={`border-line px-1 py-6 md:px-6 ${i > 0 ? 'md:border-l' : ''}`}
              >
                <dt className="label-mono">{stat.label}</dt>
                <dd className="font-display text-fg mt-2 text-4xl font-black tracking-[-0.05em] md:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Container>
    </section>
  );
}
