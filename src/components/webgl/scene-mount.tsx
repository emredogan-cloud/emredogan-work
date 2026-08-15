'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { useExperienceMode } from '@/providers/experience-mode';
import { useSceneDirector } from '@/providers/scene-director';
import { refreshScrollTriggers } from '@/lib/gsap';
import { HeroPoster } from './poster';

/**
 * The global WebGL stage — ROADMAP §P10.2, risks R3, R10, R19.
 *
 * Mounted exactly once, at the layout level, as a fixed full-viewport layer
 * behind the content. Sections never mount canvases; they ask the scene
 * director for a scene and this renders it. That is what holds the live
 * context count at one across a hero, nine chapters and a certificates
 * experience (R3).
 *
 * Three separate deferrals, deliberately not collapsed:
 *  1. `ssr: false` — Three.js has no DOM on the server and would only inflate
 *     the HTML payload.
 *  2. The dynamic import keeps the WebGL runtime out of the initial route
 *     chunk, which is what §20.2's size budget measures.
 *  3. The idle gate defers *evaluating* that chunk until after LCP. Context
 *     creation, shader compilation and geometry upload all land on the main
 *     thread, so doing them during load is exactly how a Total Blocking Time
 *     budget gets blown (R19).
 *
 * STATIC mode never reaches step 2, so it loads zero Three.js bytes — which is
 * what makes the mobile Lighthouse target achievable at all (§7).
 */

const CanvasRoot = dynamic(() => import('./canvas-root'), {
  ssr: false,
  loading: () => null,
});

export function WebGLStage() {
  const { mode, resolved } = useExperienceMode();
  const { active, progress, live, setLive } = useSceneDirector();
  const [idle, setIdle] = useState(false);

  // Stable identity: the canvas signals readiness from an effect, and an
  // inline arrow here would change every render and re-run it each time.
  const handleReady = useCallback(() => setLive(true), [setLive]);

  useEffect(() => {
    if (!resolved || mode === 'STATIC') return;

    // requestIdleCallback is absent in Safari; the timeout fallback keeps the
    // behaviour identical there rather than never mounting at all.
    const supportsIdle = typeof window.requestIdleCallback === 'function';
    const handle = supportsIdle
      ? window.requestIdleCallback(() => setIdle(true), { timeout: 2200 })
      : window.setTimeout(() => setIdle(true), 260);

    return () => {
      if (supportsIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, [resolved, mode]);

  // The canvas arriving is a layout event; triggers created before it must be
  // remeasured or they scrub against stale coordinates (R4).
  useEffect(() => {
    if (live) refreshScrollTriggers();
  }, [live]);

  const showCanvas = resolved && mode !== 'STATIC' && idle;

  // The hero owns the full scene; chapter scenes sit further back so the
  // narrative column stays the thing being read. Composition, not a quality
  // reduction — nothing about the FULL path is downgraded (§1.4).
  const isHero = active.scene === 'hero';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[var(--z-canvas)]"
      data-webgl-stage
    >
      {/* Offset right of centre on wide viewports. Every section on this site
          puts its primary reading column on the left, so a centred object
          would sit underneath the type it is meant to accompany — which is
          how text-over-WebGL contrast failures happen. */}
      <div
        className="webgl-stage absolute inset-0 transition-opacity duration-700 lg:left-[38%]"
        style={
          {
            // Read by the lg breakpoint in globals.css. Below lg the class
            // pins opacity low regardless, because there the scene sits
            // directly behind the reading column.
            '--stage-opacity': isHero ? 1 : 0.62,
            transitionTimingFunction: 'var(--ease-cinematic)',
          } as React.CSSProperties
        }
      >
        {/* The poster is the LCP element: server-rendered, no JavaScript, and
            it simply stays put if WebGL never initialises — so failure is
            invisible rather than an error state (§10.9). */}
        <HeroPoster accent={active.accent} faded={live} />

        {showCanvas ? (
          <div className="pointer-events-auto absolute inset-0">
            <CanvasRoot
              accent={active.accent}
              reduced={mode === 'REDUCED'}
              scene={active.scene}
              progress={progress}
              interactive={isHero}
              onReady={handleReady}
            />
          </div>
        ) : null}
      </div>

      {/* Text-protection scrim. Measured rather than assumed: without it, body
          copy over the bright side of the bloom drops below 4.5:1. Responsive —
          see the .webgl-scrim rules in globals.css. */}
      <div className="webgl-scrim absolute inset-0" />
    </div>
  );
}
