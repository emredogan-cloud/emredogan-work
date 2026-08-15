import { ArrowUpRight, Mail } from 'lucide-react';
import { founder, socials } from '@/data';
import { Container, Label, SectionTitle } from '@/components/layout/primitives';
import { Reveal } from '@/components/motion/reveal';
import { ContactForm } from './contact-form';

/**
 * Contact — ROADMAP §P15.
 *
 * Both paths are offered deliberately: a form for people who want one, and a
 * plain mailto for people who would rather not hand their message to a form
 * they cannot inspect. The second is not a fallback — for a technical audience
 * it is frequently the preferred route.
 */
export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-line bg-bg relative z-[var(--z-content)] border-t py-[var(--spacing-section)]"
    >
      <Container wide>
        <SectionTitle
          index="06"
          eyebrow={founder.availability}
          id="contact-heading"
          title={
            <>
              Start a
              <br />
              <span className="text-signal">conversation.</span>
            </>
          }
        />

        <div className="mt-14 grid gap-x-[var(--spacing-gutter)] gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="text-subtitle text-fg-muted">
                Cloud architecture, AI systems that have to be safe rather than impressive, and
                production mobile work. If you are building something where correctness matters more
                than speed, that is the interesting conversation.
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="border-line bg-line mt-10 flex flex-col gap-px border">
                <a
                  href={`mailto:${founder.email}`}
                  className="group bg-bg hover:bg-bg-raised flex items-center gap-4 px-6 py-5 transition-colors"
                >
                  <Mail
                    className="text-signal h-4 w-4 shrink-0"
                    aria-hidden="true"
                    strokeWidth={2}
                  />
                  <span className="flex flex-col">
                    <Label>Email directly</Label>
                    <span className="font-display text-fg mt-1 font-semibold">{founder.email}</span>
                  </span>
                </a>
                {socials
                  .filter((s) => s.href.startsWith('http'))
                  .map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group bg-bg hover:bg-bg-raised flex items-center gap-4 px-6 py-5 transition-colors"
                    >
                      <ArrowUpRight
                        className="text-signal h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                        strokeWidth={2}
                      />
                      <span className="flex flex-col">
                        <Label>{social.label}</Label>
                        <span className="font-display text-fg mt-1 font-semibold">
                          {social.handle}
                        </span>
                      </span>
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ))}
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <p className="label-mono mt-8 block tracking-[0.06em] normal-case">
                Based in {founder.location} · {founder.timezone} · replies within a day or two
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <ContactForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
