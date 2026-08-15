'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { loadGsap, loadSplitText } from '@/lib/lazy-gsap';
import { useExperienceMode } from '@/providers/experience-mode';
import { cn } from '@/lib/cn';

/**
 * Entrance primitives — ROADMAP §P8.4.
 *
 * Two rules govern everything in this file.
 *
 * **1. The hidden state is owned by GSAP, never by an inline style.** Marking
 * an element hidden in JSX and relying on an animation to un-hide it means any
 * failure of that animation — a ScrollTrigger that never refreshes, a throttled
 * background tab, a chunk that fails to load — leaves real content permanently
 * invisible with no way for the reader to recover it. The default is visible;
 * animation is additive. This is also what makes rule 2 safe.
 *
 * **2. GSAP is loaded lazily.** It is ~110 kB gzipped and was the largest item
 * in the initial payload. Because of rule 1, deferring it costs nothing but a
 * few hundred milliseconds of animation on a slow connection.
 *
 * Each component creates a `gsap.context()` and reverts it on unmount, which is
 * what `@gsap/react`'s `useGSAP` does internally — done by hand here so the
 * library can be imported inside the effect rather than at module scope. The
 * acceptance criterion that unmounting returns `ScrollTrigger.getAll().length`
 * to baseline depends on that revert.
 */

interface RevealProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly delay?: number;
  readonly distance?: number;
  /** Play on load rather than on scroll — used by the hero. */
  readonly immediate?: boolean;
}

export function Reveal({
  children,
  className,
  delay = 0,
  distance = 28,
  immediate = false,
}: RevealProps) {
  const scope = useRef<HTMLDivElement>(null);
  const { mode, resolved } = useExperienceMode();
  const reduced = mode === 'REDUCED';

  useEffect(() => {
    if (!resolved || reduced) return;
    const target = scope.current;
    if (!target) return;

    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    void loadGsap().then(({ gsap }) => {
      if (cancelled || !scope.current) return;

      ctx = gsap.context(() => {
        gsap.fromTo(
          target,
          { autoAlpha: 0, y: distance },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            delay,
            ease: 'power3.out',
            ...(immediate
              ? {}
              : {
                  scrollTrigger: {
                    trigger: target,
                    // Far enough in that the animation is seen, rather than
                    // being over before the element is looked at.
                    start: 'top 88%',
                    once: true,
                  },
                }),
          },
        );
      }, scope);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [resolved, reduced, delay, distance, immediate]);

  return (
    <div ref={scope} className={cn(className)}>
      {children}
    </div>
  );
}

/**
 * Line-split text reveal.
 *
 * R13 — SplitText must not run before webfonts settle. Splitting against
 * fallback metrics and then swapping the real face reflows every line box,
 * which at 8–20vw is an enormous layout shift. The `document.fonts.ready` gate
 * is what holds CLS at ~0.
 */
export function TextReveal({
  children,
  className,
  delay = 0,
  stagger = 0.09,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly delay?: number;
  readonly stagger?: number;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const { mode, resolved } = useExperienceMode();
  const reduced = mode === 'REDUCED';

  useEffect(() => {
    if (!resolved || reduced) return;
    if (!scope.current) return;

    let split: { revert: () => void } | null = null;
    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    void (async () => {
      const [{ gsap }, SplitText] = await Promise.all([loadGsap(), loadSplitText()]);
      await document.fonts.ready;
      if (cancelled || !scope.current) return;

      ctx = gsap.context(() => {
        const instance = new SplitText(scope.current, {
          type: 'lines',
          linesClass: 'split-line',
          // The mask wrapper is what makes lines rise out of nothing rather
          // than sliding over their neighbours.
          mask: 'lines',
        });
        split = instance;

        gsap.from(instance.lines, {
          yPercent: 118,
          duration: 1.05,
          delay,
          stagger,
          ease: 'power4.out',
          // Revert the split once the reveal has played.
          //
          // The mask wrappers are `overflow: hidden`, and a diacritic sitting
          // above the cap height gets clipped by them — which silently turned
          // "DOĞAN" into "DOGAN" in the site's own headline. Reverting restores
          // the original DOM: no wrappers, no clipping, and the accessible text
          // node is exactly what the server rendered. The animation has already
          // finished at the natural position, so nothing moves.
          onComplete: () => {
            instance.revert();
            split = null;
          },
        });
      }, scope);
    })();

    return () => {
      cancelled = true;
      split?.revert();
      ctx?.revert();
    };
  }, [resolved, reduced, delay, stagger]);

  return (
    <div ref={scope} data-reveal className={cn(className)}>
      {children}
    </div>
  );
}

/** Scrubbed parallax translation. Purely decorative, so it is skipped whole
 *  under REDUCED rather than run at a smaller amplitude. */
export function Parallax({
  children,
  className,
  amount = 80,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly amount?: number;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const { mode, resolved } = useExperienceMode();

  useEffect(() => {
    if (!resolved || mode === 'REDUCED') return;
    const target = scope.current;
    if (!target) return;

    let ctx: { revert: () => void } | null = null;
    let cancelled = false;

    void loadGsap().then(({ gsap }) => {
      if (cancelled || !scope.current) return;
      ctx = gsap.context(() => {
        gsap.to(target, {
          y: -amount,
          ease: 'none',
          scrollTrigger: { trigger: target, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }, scope);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [resolved, mode, amount]);

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
