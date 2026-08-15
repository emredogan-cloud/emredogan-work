import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * GSAP registration and the Lenis bridge — ROADMAP §P8.2, risk R4.
 *
 * R4 is the highest-frequency failure in a site with this much pinning: two
 * independent scroll authorities (Lenis's virtual scroll and ScrollTrigger's
 * own listener) drift apart, producing pins that start a few pixels late,
 * scrubs that jitter, and triggers that never fire. The fix is to make Lenis
 * the only authority and have it drive ScrollTrigger explicitly.
 *
 * All plugin registration happens exactly once, guarded, because registering
 * twice in React strict mode double-invokes plugin side effects.
 */

let registered = false;

export function registerGsap(): void {
  if (registered || typeof window === 'undefined') return;
  // Only ScrollTrigger is registered eagerly, because every scroll-driven
  // component needs it. SplitText is registered by the one component that
  // uses it (see registerSplitText below) — importing it here put ~30 kB of
  // text-splitting code into the initial bundle for a single headline, and
  // silently defeated the dynamic import in TextReveal.
  gsap.registerPlugin(ScrollTrigger);

  // GSAP's ticker becomes the single RAF loop for the whole site (§P18.8).
  // lagSmoothing(0) stops GSAP from "catching up" after a long frame, which
  // would otherwise teleport a scrubbed timeline and desynchronise it from
  // the scroll position the user is actually at.
  gsap.ticker.lagSmoothing(0);

  registered = true;
}

/** Motion tokens live in CSS (§P4.2) so GSAP and Motion cannot drift on feel.
 *  Read them once, lazily, from the computed root styles. */
let cachedTokens: Readonly<Record<string, string>> | null = null;

export function motionTokens(): Readonly<Record<string, string>> {
  if (cachedTokens) return cachedTokens;
  if (typeof window === 'undefined') return {};

  const styles = getComputedStyle(document.documentElement);
  const read = (name: string) => styles.getPropertyValue(name).trim();

  cachedTokens = {
    easeBrutal: read('--ease-brutal') || 'cubic-bezier(0.16, 1, 0.3, 1)',
    easeCinematic: read('--ease-cinematic') || 'cubic-bezier(0.65, 0, 0.35, 1)',
    easeSnap: read('--ease-snap') || 'cubic-bezier(0.22, 1, 0.36, 1)',
    durQuick: read('--dur-quick') || '0.24s',
    durBase: read('--dur-base') || '0.45s',
    durSlow: read('--dur-slow') || '0.85s',
  };
  return cachedTokens;
}

/** Parse a CSS `cubic-bezier(...)` token into the CustomEase-free form GSAP
 *  accepts natively, so the same curve drives both libraries. */
export function toGsapEase(cssEase: string): string {
  const match = /cubic-bezier\(([^)]+)\)/.exec(cssEase);
  if (!match?.[1]) return 'power3.out';
  const parts = match[1].split(',').map((n) => Number.parseFloat(n.trim()));
  if (parts.length !== 4 || parts.some(Number.isNaN)) return 'power3.out';
  return `cubic-bezier(${parts.join(',')})`;
}

/** Seconds, from a CSS duration token that may be in `s` or `ms`. */
export function toSeconds(cssDuration: string): number {
  const value = Number.parseFloat(cssDuration);
  if (Number.isNaN(value)) return 0.45;
  return cssDuration.trim().endsWith('ms') ? value / 1000 : value;
}

/**
 * Refresh every ScrollTrigger once the page has actually settled.
 *
 * Trigger positions are computed from layout, so anything that changes layout
 * after they are created leaves them measuring stale coordinates. On this site
 * that means: webfonts resolving (display type at 20vw moves a *lot*), the
 * WebGL canvas mounting, chapter assets settling, and any resize. Each of
 * those calls this.
 */
export function refreshScrollTriggers(): void {
  ScrollTrigger.refresh();
}

/**
 * Register SplitText lazily.
 *
 * Called by TextReveal after it has dynamically imported the plugin, so the
 * text-splitting code is fetched only on routes that actually reveal type.
 */
export function registerSplitText(plugin: object): void {
  gsap.registerPlugin(plugin);
}

export { gsap, ScrollTrigger };
