'use client';

import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import type Lenis from 'lenis';
import { loadGsap } from '@/lib/lazy-gsap';
import { useExperienceMode } from './experience-mode';

/**
 * The single global Lenis instance — ROADMAP §P8.1, risk R4.
 *
 * Exactly one instance exists for the whole page. Under REDUCED it is not
 * created at all and the browser's native scroll is used, because smoothing
 * scroll is itself motion and a visitor who asked for less motion should not
 * get an eased scroll they cannot stop.
 */

/**
 * The context carries a *ref* to the instance rather than the instance itself.
 *
 * Storing it in state would mean calling setState from inside an effect, which
 * cascades a render through the whole tree the moment Lenis initialises — for
 * a value that only ever gets read inside event handlers. A ref gives the same
 * access with no render at all.
 */
type LenisRef = React.RefObject<Lenis | null>;

const LenisContext = createContext<LenisRef | null>(null);

export function LenisProvider({ children }: { readonly children: ReactNode }) {
  const { mode, resolved } = useExperienceMode();
  const instanceRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // REDUCED: no virtual scroll at all. Native scroll, native momentum.
    if (!resolved || mode === 'REDUCED') return;

    let disposed = false;
    let teardown: (() => void) | null = null;

    // Lenis and GSAP are both loaded after the first paint: smooth scroll is an
    // enhancement, and the native scroll that runs until they arrive is a
    // perfectly good scroll.
    void (async () => {
      const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([
        import('lenis'),
        loadGsap(),
      ]);
      if (disposed) return;

      const instance = new Lenis({
        // GSAP's ticker drives this instead of Lenis's own RAF, so the whole
        // site runs on one animation loop (§P18.8) and Lenis and ScrollTrigger
        // can never be a frame apart.
        autoRaf: false,
        lerp: 0.11,
        wheelMultiplier: 1,
        // Emulated touch momentum is consistently worse than the platform's
        // own, and on the showcase it fights the vertical-drag-to-scroll path
        // over the canvas (§P10.6).
        syncTouch: false,
        touchMultiplier: 1.6,
        // Vertical drag over the WebGL canvas must still scroll the page, so
        // Lenis may not swallow gestures inside `[data-lenis-prevent]`.
        prevent: (node) => node.hasAttribute('data-lenis-prevent'),
      });

      instanceRef.current = instance;

      // Lenis becomes the scroll authority: every position update pushes
      // ScrollTrigger forward explicitly rather than both listening separately.
      const onScroll = () => ScrollTrigger.update();
      instance.on('scroll', onScroll);

      const tick = (time: number) => {
        // GSAP's ticker reports seconds; Lenis expects milliseconds.
        instance.raf(time * 1000);
      };
      gsap.ticker.add(tick);

      // Trigger positions are measured from layout, so they must be recomputed
      // after anything that moves it. Fonts are the big one: display type at up
      // to 20vw shifts enormously when the webfont swaps in.
      let refreshTimer: number | undefined;
      const scheduleRefresh = () => {
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
      };

      void document.fonts?.ready.then(scheduleRefresh);

      const resizeObserver = new ResizeObserver(scheduleRefresh);
      resizeObserver.observe(document.body);

      teardown = () => {
        window.clearTimeout(refreshTimer);
        resizeObserver.disconnect();
        gsap.ticker.remove(tick);
        instance.off('scroll', onScroll);
        instance.destroy();
        instanceRef.current = null;
      };
    })();

    return () => {
      disposed = true;
      teardown?.();
    };
  }, [mode, resolved]);

  return <LenisContext.Provider value={instanceRef}>{children}</LenisContext.Provider>;
}

/** Ref to the global Lenis instance. `.current` is null under REDUCED, and
 *  before the instance has been created. */
export function useLenis(): LenisRef | null {
  return useContext(LenisContext);
}

/**
 * Scroll to a target, correct in every mode.
 *
 * Falls back to native `scrollIntoView` when Lenis is absent (REDUCED), so
 * anchor navigation behaves identically for a visitor who opted out of motion.
 */
export function useScrollTo(): (target: string | HTMLElement, offset?: number) => void {
  const lenisRef = useLenis();

  return (target, offset = -96) => {
    // Read at call time, not render time — by the time anyone clicks an
    // anchor the instance exists, and under REDUCED it deliberately does not.
    const lenis = lenisRef?.current;
    if (lenis) {
      lenis.scrollTo(target, { offset, duration: 1.1 });
      return;
    }
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    element?.scrollIntoView({ behavior: 'auto', block: 'start' });
  };
}
