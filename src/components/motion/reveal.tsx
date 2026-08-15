'use client';

import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, registerGsap, registerSplitText } from '@/lib/gsap';
import { useExperienceMode } from '@/providers/experience-mode';
import { cn } from '@/lib/cn';

/**
 * Entrance primitives — ROADMAP §P8.4.
 *
 * Everything here runs through `useGSAP` with a scope, which is what makes
 * cleanup automatic: leaving a scope reverts its tweens and kills its
 * ScrollTriggers. The acceptance criterion that unmounting returns
 * `ScrollTrigger.getAll().length` to baseline only holds because no component
 * is allowed to call bare `gsap.to` (see docs/motion-guidelines.md).
 *
 * **The hidden state is owned by GSAP, never by an inline style.** This is the
 * single most important detail in the file. Marking the element hidden in JSX
 * and relying on an animation to un-hide it means that any failure of that
 * animation — a ScrollTrigger that never refreshes, a throttled background
 * tab, a JS error earlier in the tree — leaves real content permanently
 * invisible with no way for the reader to recover it. Letting GSAP set the
 * from-state means the default is *visible*, and animation is purely additive.
 * `useGSAP` runs in a layout effect, before paint, so there is still no flash.
 *
 * Under REDUCED nothing runs at all and content renders normally.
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

  useGSAP(
    () => {
      if (!resolved || reduced) return;
      registerGsap();
      const target = scope.current;
      if (!target) return;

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
                  // Fire when the element is a comfortable way into the
                  // viewport rather than the instant it crosses the edge —
                  // otherwise the animation is over before it is looked at.
                  start: 'top 88%',
                  once: true,
                  // Anything already scrolled past when the trigger is created
                  // is shown immediately rather than waiting for a scroll that
                  // may never come (deep links, restored scroll position).
                  invalidateOnRefresh: true,
                },
              }),
        },
      );
    },
    { scope, dependencies: [resolved, reduced, delay, distance, immediate] },
  );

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
 * which at 8–20vw is an enormous layout shift. The `document.fonts.ready`
 * gate below is what holds CLS at ~0.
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

  useGSAP(
    () => {
      if (!resolved || reduced) return;
      registerGsap();
      const target = scope.current;
      if (!target) return;

      let split: { revert: () => void } | null = null;
      let cancelled = false;

      void document.fonts.ready.then(async () => {
        if (cancelled || !scope.current) return;
        const { SplitText } = await import('gsap/SplitText');
        if (cancelled || !scope.current) return;
        registerSplitText(SplitText);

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
          // The mask wrappers are `overflow: hidden`, and a diacritic that sits
          // above the cap height gets clipped by them — which silently turned
          // "DOĞAN" into "DOGAN" in the site's own headline. Reverting restores
          // the original DOM: no wrappers, no clipping, and the accessible text
          // node is back to exactly what the server rendered. The animation has
          // finished at the natural position by then, so nothing moves.
          onComplete: () => {
            instance.revert();
            split = null;
          },
        });
      });

      return () => {
        cancelled = true;
        split?.revert();
      };
    },
    { scope, dependencies: [resolved, reduced, delay, stagger] },
  );

  return (
    <div ref={scope} data-reveal className={cn(className)}>
      {children}
    </div>
  );
}

/** Scrubbed parallax translation. Purely decorative, so it is skipped whole
 *  under REDUCED rather than being run at a smaller amplitude. */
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

  useGSAP(
    () => {
      if (!resolved || mode === 'REDUCED') return;
      registerGsap();
      const target = scope.current;
      if (!target) return;

      gsap.to(target, {
        y: -amount,
        ease: 'none',
        scrollTrigger: {
          trigger: target,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    },
    { scope, dependencies: [resolved, mode, amount] },
  );

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
