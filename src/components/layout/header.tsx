'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { navigation } from '@/config/navigation';
import { useScrollTo } from '@/providers/lenis';
import { useExperienceMode } from '@/providers/experience-mode';
import { cn } from '@/lib/cn';
import { ThemeToggle } from './theme-toggle';
import { MotionToggle } from './motion-toggle';

/**
 * Header — ROADMAP §P9.
 *
 * Three things here are less obvious than they look:
 *
 *  1. Scroll-spy uses IntersectionObserver, not scroll arithmetic. With pinned
 *     sections an element's offsetTop stops corresponding to the scroll
 *     position at which it is on screen, so any maths-based scroll-spy reports
 *     the wrong section for the entire pinned range.
 *
 *  2. Anchor navigation goes through Lenis when Lenis exists and falls back to
 *     scrollIntoView when it does not, so a REDUCED-mode visitor gets the same
 *     landing position rather than a broken jump.
 *
 *  3. The sliding active indicator is measured and moved directly rather than
 *     animated by a library. The obvious implementation is Motion's shared
 *     `layoutId`, but `motion` is ~45 kB gzipped and the header was the only
 *     consumer on the whole site — a large fraction of the initial JS budget
 *     for two transitions. Measuring the active link and translating one bar
 *     is a dozen lines, is visually identical, and leaves the site with a
 *     single animation library, which is what §2.7's no-duplication rule is
 *     actually protecting.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string>('index');
  const [menuOpen, setMenuOpen] = useState(false);
  const lastY = useRef(0);
  const navRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const scrollTo = useScrollTo();
  const { mode } = useExperienceMode();

  // Hide-on-down / reveal-on-up. Disabled under REDUCED, where a header that
  // moves on its own is exactly the motion the visitor opted out of.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (mode !== 'REDUCED') {
        setHidden(y > lastY.current && y > 240 && !menuOpen);
      }
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mode, menuOpen]);

  // Scroll-spy. The negative top and bottom margins collapse the observation
  // root to a band across the middle of the viewport, so the highlighted item
  // is whatever the reader is actually looking at. Ratio thresholds do not
  // work here: a section taller than the viewport can never reach one.
  useEffect(() => {
    const sections = navigation
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { threshold: 0, rootMargin: '-45% 0px -45% 0px' },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Position the indicator under the active link. A layout effect so the bar
  // is never painted at a stale position for a frame.
  useLayoutEffect(() => {
    const list = navRef.current;
    const bar = indicatorRef.current;
    if (!list || !bar) return;

    const current = list.querySelector<HTMLElement>(`[data-nav-id="${active}"]`);
    if (!current) return;

    bar.style.width = `${current.offsetWidth}px`;
    bar.style.transform = `translateX(${current.offsetLeft}px)`;
    bar.style.opacity = '1';
  }, [active]);

  // Escape closes the mobile menu and returns focus to the trigger.
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleNav = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      setMenuOpen(false);
      scrollTo(href);
      // Keep the URL shareable without triggering a native jump.
      window.history.replaceState(null, '', href);
    },
    [scrollTo],
  );

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-[var(--z-header)] transition-transform duration-500',
        hidden ? '-translate-y-full' : 'translate-y-0',
      )}
      style={{ transitionTimingFunction: 'var(--ease-brutal)' }}
    >
      {/* Always present, behind the bar. The bar itself only gains a border
          and blur once scrolled, but the nav needs contrast from the first
          frame — at the top of the page it sits directly over the 3D object. */}
      <div
        aria-hidden="true"
        className="header-wash pointer-events-none absolute inset-x-0 top-0 h-32"
      />

      <div
        className={cn(
          'relative flex items-center justify-between gap-4 border-b px-[var(--spacing-gutter)] py-4 transition-colors duration-300',
          scrolled ? 'border-line bg-bg/85 backdrop-blur-xl' : 'border-transparent bg-transparent',
        )}
      >
        <a
          href="#index"
          onClick={(e) => handleNav(e, '#index')}
          className="group flex items-baseline gap-3"
        >
          <span className="font-display text-fg text-lg font-black tracking-[-0.04em]">
            EMRE DOĞAN
          </span>
          <span
            aria-hidden="true"
            className="bg-signal hidden h-2 w-2 transition-transform duration-300 group-hover:scale-150 sm:block"
          />
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Sections" className="hidden lg:block">
          <ul ref={navRef} className="relative flex items-center gap-1">
            {navigation.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    data-nav-id={item.id}
                    onClick={(e) => handleNav(e, item.href)}
                    aria-current={isActive ? 'location' : undefined}
                    className={cn(
                      'flex min-h-[44px] items-center gap-2 px-3 py-2 font-mono text-[0.6875rem] tracking-[0.14em] uppercase transition-colors',
                      isActive ? 'text-fg' : 'text-fg-faint hover:text-fg',
                    )}
                  >
                    <span aria-hidden="true" className="text-signal">
                      {item.index}
                    </span>
                    {item.label}
                  </a>
                </li>
              );
            })}
            {/* One bar, moved to the active link. */}
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="bg-signal pointer-events-none absolute bottom-0 left-0 h-[2px] opacity-0 transition-[transform,width,opacity] duration-500"
              style={{ transitionTimingFunction: 'var(--ease-brutal)' }}
            />
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <MotionToggle />
          <ThemeToggle />
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="border-line flex h-11 w-11 items-center justify-center border lg:hidden"
          >
            <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
            <span aria-hidden="true" className="flex flex-col gap-[5px]">
              <span
                className={cn(
                  'bg-fg block h-[2px] w-5 transition-transform duration-300',
                  menuOpen && 'translate-y-[7px] rotate-45',
                )}
              />
              <span
                className={cn(
                  'bg-fg block h-[2px] w-5 transition-opacity duration-200',
                  menuOpen && 'opacity-0',
                )}
              />
              <span
                className={cn(
                  'bg-fg block h-[2px] w-5 transition-transform duration-300',
                  menuOpen && '-translate-y-[7px] -rotate-45',
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile navigation. Kept mounted and collapsed with a grid-rows
          transition rather than unmounted, so it animates both ways without
          an presence library — and so its links stay in the accessibility
          tree consistently. `inert` removes them from focus when closed. */}
      <nav
        id="mobile-nav"
        aria-label="Sections"
        inert={!menuOpen}
        className={cn(
          'border-line bg-bg grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 lg:hidden',
          menuOpen ? 'grid-rows-[1fr] border-b opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
        style={{ transitionTimingFunction: 'var(--ease-brutal)' }}
      >
        <ul className="flex min-h-0 flex-col">
          {navigation.map((item) => (
            <li key={item.id} className="border-line border-t first:border-t-0">
              <a
                href={item.href}
                onClick={(e) => handleNav(e, item.href)}
                aria-current={active === item.id ? 'location' : undefined}
                className="flex min-h-[56px] items-center gap-4 px-[var(--spacing-gutter)] py-4"
              >
                <span aria-hidden="true" className="label-mono text-signal">
                  {item.index}
                </span>
                <span className="font-display text-2xl font-bold tracking-[-0.03em]">
                  {item.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
