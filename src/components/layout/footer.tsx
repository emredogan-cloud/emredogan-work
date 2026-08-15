import { ArrowUpRight } from 'lucide-react';
import { founder, socials } from '@/data';
import { navigation } from '@/config/navigation';
import { Container, Label } from './primitives';

/**
 * Footer.
 *
 * The copyright year is computed on the server during render. Computing it in
 * the browser would produce different markup on the server and the client
 * whenever a build straddles midnight UTC (R9) — a real, if rare, hydration
 * warning that is trivially avoidable.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-line bg-bg relative border-t">
      <Container wide className="py-[var(--spacing-chapter)]">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="display-sm font-display text-fg text-4xl leading-[0.9] font-black tracking-[-0.05em] sm:text-5xl">
              Let’s build
              <br />
              something
              <br />
              <span className="text-signal">deterministic.</span>
            </p>
            <p className="text-fg-muted mt-6 max-w-sm">{founder.availability}.</p>
          </div>

          <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
            <Label className="mb-5 block">Sections</Label>
            <ul className="flex flex-col gap-2.5">
              {navigation.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="text-fg-muted hover:text-signal inline-flex min-h-[24px] items-center gap-3 transition-colors"
                  >
                    <span aria-hidden="true" className="label-mono">
                      {item.index}
                    </span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <Label className="mb-5 block">Elsewhere</Label>
            <ul className="flex flex-col gap-2.5">
              {socials.map((social) => {
                const external = social.href.startsWith('http');
                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="group text-fg-muted hover:text-signal inline-flex min-h-[24px] items-center gap-2 transition-colors"
                    >
                      {social.label}
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                        strokeWidth={2}
                      />
                      {external ? <span className="sr-only">(opens in a new tab)</span> : null}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="border-line mt-16 flex flex-col gap-4 border-t pt-8 sm:flex-row sm:items-center sm:justify-between">
          <Label>
            © {year} {founder.name}
          </Label>
          <Label>
            {founder.location} · {founder.timezone}
          </Label>
          <Label>Built with Next.js, Three.js &amp; GSAP</Label>
        </div>
      </Container>
    </footer>
  );
}
