'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

/**
 * Experience modes — ROADMAP §7.
 *
 * FULL     WebGL2 + desktop-class pointer and viewport. Everything renders:
 *          native DPR (capped at 2), post-processing on, full particle counts,
 *          full shader complexity, OrbitControls, all scroll choreography.
 *          Nothing inside FULL is ever reduced. There is no downgrade path.
 *
 * REDUCED  The visitor asked for less motion, via the OS or the in-app toggle.
 *          Full visual composition, one static frame, no RAF loop, no
 *          scroll-driven motion, opacity-only transitions.
 *
 * STATIC   No WebGL2, or a coarse pointer on a narrow viewport, or context
 *          creation failed. Editorial layout carrying identical narrative
 *          content. Loads zero Three.js bytes.
 *
 * This is a capability switch, not a quality dial. Nothing here reduces
 * desktop fidelity for a weaker device's benefit — the weaker device gets a
 * different, deliberately simpler experience instead (§1.4).
 */
export type ExperienceMode = 'FULL' | 'REDUCED' | 'STATIC';

interface ExperienceModeValue {
  readonly mode: ExperienceMode;
  /** True only after the client has resolved capability. Components use this
   *  to avoid animating on the very first frame. */
  readonly resolved: boolean;
  /** The visitor's explicit in-app motion choice, if they made one. */
  readonly motionOverride: 'reduced' | 'full' | null;
  readonly setMotionOverride: (value: 'reduced' | 'full' | null) => void;
  readonly capability: {
    readonly webgl2: boolean;
    readonly finePointer: boolean;
    readonly wideViewport: boolean;
  };
}

const ExperienceModeContext = createContext<ExperienceModeValue | null>(null);

const STORAGE_KEY = 'ed.motion-preference';

/**
 * Probe for a usable WebGL2 context.
 *
 * Deliberately creates and immediately discards a throwaway context rather
 * than inspecting `window.WebGL2RenderingContext`, because the constructor
 * existing does not mean a context can actually be created — blocklisted
 * drivers and exhausted context budgets both fail at creation time. The probe
 * context is explicitly lost afterwards so it never counts against the
 * browser's live-context budget, which the one-canvas rule (R3) depends on.
 */
function probeWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function ExperienceModeProvider({ children }: { readonly children: ReactNode }) {
  /**
   * R9 — server and first client paint must produce identical markup. STATIC
   * is the shared baseline: it is the composition that works without any
   * capability at all, so rendering it first can never mismatch. FULL upgrades
   * on top of it after mount, changing what *mounts* rather than what the
   * initial HTML says.
   */
  const [mode, setMode] = useState<ExperienceMode>('STATIC');
  const [resolved, setResolved] = useState(false);
  const [motionOverride, setMotionOverrideState] = useState<'reduced' | 'full' | null>(null);
  const [capability, setCapability] = useState({
    webgl2: false,
    finePointer: false,
    wideViewport: false,
  });

  // Read the persisted override once, after mount. Reading localStorage during
  // render is the classic hydration mismatch.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'reduced' || stored === 'full') setMotionOverrideState(stored);
    } catch {
      // Private browsing / disabled storage — the default is fine.
    }
  }, []);

  useEffect(() => {
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(pointer: fine)');
    const widthQuery = window.matchMedia('(min-width: 768px)');

    const resolve = () => {
      const webgl2 = probeWebGL2();
      const finePointer = pointerQuery.matches;
      const wideViewport = widthQuery.matches;
      setCapability({ webgl2, finePointer, wideViewport });

      // Explicit user choice beats the OS hint in both directions: someone who
      // turned motion back on in-app has asked for it.
      const prefersReduced =
        motionOverride === 'reduced' || (motionOverride === null && reducedQuery.matches);

      if (prefersReduced) {
        setMode('REDUCED');
      } else if (webgl2 && (finePointer || wideViewport)) {
        setMode('FULL');
      } else {
        setMode('STATIC');
      }
      setResolved(true);
    };

    resolve();

    reducedQuery.addEventListener('change', resolve);
    pointerQuery.addEventListener('change', resolve);
    widthQuery.addEventListener('change', resolve);
    return () => {
      reducedQuery.removeEventListener('change', resolve);
      pointerQuery.removeEventListener('change', resolve);
      widthQuery.removeEventListener('change', resolve);
    };
  }, [motionOverride]);

  // Mirror the resolved mode onto <html> so CSS can respond without a class
  // being threaded through every component.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset['mode'] = mode;
    root.dataset['motion'] = mode === 'REDUCED' ? 'reduced' : 'full';
  }, [mode]);

  const setMotionOverride = useCallback((value: 'reduced' | 'full' | null) => {
    setMotionOverrideState(value);
    try {
      if (value === null) window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Non-fatal: the preference simply will not survive a reload.
    }
  }, []);

  const value = useMemo<ExperienceModeValue>(
    () => ({ mode, resolved, motionOverride, setMotionOverride, capability }),
    [mode, resolved, motionOverride, setMotionOverride, capability],
  );

  return <ExperienceModeContext.Provider value={value}>{children}</ExperienceModeContext.Provider>;
}

export function useExperienceMode(): ExperienceModeValue {
  const ctx = useContext(ExperienceModeContext);
  if (!ctx) {
    throw new Error('useExperienceMode must be used within <ExperienceModeProvider>.');
  }
  return ctx;
}

/** Convenience: is the heavy path active? */
export function useIsFullExperience(): boolean {
  return useExperienceMode().mode === 'FULL';
}

/** Convenience: should motion be suppressed? */
export function useIsReducedMotion(): boolean {
  return useExperienceMode().mode === 'REDUCED';
}
