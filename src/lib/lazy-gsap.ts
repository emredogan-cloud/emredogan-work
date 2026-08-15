import type gsapType from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';
import type { SplitText as SplitTextType } from 'gsap/SplitText';

/**
 * Deferred GSAP loader.
 *
 * GSAP + ScrollTrigger is ~110 kB gzipped and was the single largest item in
 * the initial payload — bigger than react-dom. It is also, on the mobile path,
 * the main contributor to Total Blocking Time, because it is parsed and
 * executed during hydration on a throttled CPU.
 *
 * Deferring it is only safe because of a decision made earlier: `Reveal` lets
 * GSAP own the hidden from-state rather than setting `visibility: hidden` in
 * JSX. Content is therefore visible *by default* and animation is purely
 * additive — so a visitor whose connection drops the chunk, or who reads the
 * page before it arrives, sees everything. If reveals still hid their children
 * in markup, deferring the library that un-hides them would be a way to ship a
 * blank page.
 *
 * One module-level promise, so forty `Reveal`s trigger one fetch and share the
 * result. Everything after the first await is synchronous.
 */

export interface GsapBundle {
  readonly gsap: typeof gsapType;
  readonly ScrollTrigger: typeof ScrollTriggerType;
}

let bundlePromise: Promise<GsapBundle> | null = null;

export function loadGsap(): Promise<GsapBundle> {
  bundlePromise ??= (async () => {
    const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);

    gsap.registerPlugin(ScrollTrigger);

    // GSAP's ticker becomes the single RAF loop for the site (§P18.8).
    // lagSmoothing(0) stops GSAP from "catching up" after a long frame, which
    // would otherwise teleport a scrubbed timeline away from the scroll
    // position the reader is actually at.
    gsap.ticker.lagSmoothing(0);

    return { gsap, ScrollTrigger };
  })();

  return bundlePromise;
}

/** True once the bundle has been requested — lets callers skip re-entry. */
export function isGsapRequested(): boolean {
  return bundlePromise !== null;
}

/** SplitText is loaded separately again: only the two headline components use
 *  it, so it should not ride along with the scroll machinery. */
let splitTextPromise: Promise<typeof SplitTextType> | null = null;

export function loadSplitText(): Promise<typeof SplitTextType> {
  splitTextPromise ??= (async () => {
    const [{ gsap }, { SplitText }] = await Promise.all([loadGsap(), import('gsap/SplitText')]);
    gsap.registerPlugin(SplitText);
    return SplitText;
  })();
  return splitTextPromise;
}
