'use client';

import { Activity, Pause } from 'lucide-react';
import { useExperienceMode } from '@/providers/experience-mode';

/**
 * The site-wide motion control (WCAG 2.2.2).
 *
 * This is the mechanism that makes every looping and scroll-driven animation
 * on the site conformant — one control, always reachable, persisted. Toggling
 * it flips the whole tree into REDUCED, which tears down Lenis, stops the RAF
 * loop and flattens pinning.
 */
export function MotionToggle() {
  const { mode, setMotionOverride } = useExperienceMode();
  const reduced = mode === 'REDUCED';

  return (
    <button
      type="button"
      onClick={() => setMotionOverride(reduced ? 'full' : 'reduced')}
      aria-pressed={reduced}
      className="border-line text-fg-muted hover:border-signal hover:text-fg flex h-11 w-11 items-center justify-center border transition-colors"
      aria-label={reduced ? 'Enable animations' : 'Reduce animations'}
    >
      {reduced ? (
        <Pause className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
      ) : (
        <Activity className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
      )}
    </button>
  );
}
