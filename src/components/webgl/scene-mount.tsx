'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { useExperienceMode } from '@/providers/experience-mode';
import { useSceneDirector } from '@/providers/scene-director';
import { isGsapRequested, loadGsap } from '@/lib/lazy-gsap';
import { HeroPoster } from './poster';

/**
 * The global WebGL stage — ROADMAP §P10.2, risks R3, R10, R19.
 *
 * Mounted exactly once, at the layout level, as a fixed full-viewport layer
 * behind the content. Sections never mount canvases; they ask the scene
 * director for a scene and this renders it. That is what holds the live
 * context count at one across a hero, eight chapters and a certificates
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

/**
 * Positioning shared by the poster layer and the canvas layer.
 *
 * They are siblings rather than nested, so they must be positioned identically
 * to stay registered. Offset right of centre on wide viewports: every section
 * puts its reading column on the left, and a centred object would sit under
 * the type it is meant to accompany.
 */
const STAGE_LAYER = 'webgl-stage absolute inset-0 transition-opacity duration-700 lg:left-[38%]';

function stageStyle(isHero: boolean): React.CSSProperties {
  return {
    // Read by the lg breakpoint in globals.css. Below lg the class pins
    // opacity low regardless, because there the scene sits directly behind
    // the reading column.
    '--stage-opacity': isHero ? 1 : 0.62,
    transitionTimingFunction: 'var(--ease-cinematic)',
  } as React.CSSProperties;
}

export function WebGLStage() {
  const { mode, resolved } = useExperienceMode();
  const { active, progress, live, setLive, sceneVisible } = useSceneDirector();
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
  // remeasured or they scrub against stale coordinates (R4). Only if GSAP has
  // actually been requested — this must not be the thing that pulls it in.
  useEffect(() => {
    if (!live || !isGsapRequested()) return;
    void loadGsap().then(({ ScrollTrigger }) => ScrollTrigger.refresh());
  }, [live]);

  const showCanvas = resolved && mode !== 'STATIC' && idle;

  // The hero owns the full scene; chapter scenes sit further back so the
  // narrative column stays the thing being read. Composition, not a quality
  // reduction — nothing about the FULL path is downgraded (§1.4).
  const isHero = active.scene === 'hero';

  return (
    // Deliberately NOT aria-hidden. This container holds the focusable 3D
    // control (role="application", arrow-key rotation), and marking the whole
    // subtree hidden removes that control from the accessibility tree while
    // leaving it in the tab order — a keyboard user lands on a stop that
    // announces nothing. The genuinely decorative parts below carry their own
    // aria-hidden instead.
    <div className="pointer-events-none fixed inset-0 z-[var(--z-canvas)]" data-webgl-stage>
      {/* The poster is the LCP element: server-rendered, no JavaScript, and it
          simply stays put if WebGL never initialises — so failure is invisible
          rather than an error state (§10.9). Purely decorative. */}
      <div aria-hidden="true" className={STAGE_LAYER} style={stageStyle(isHero)}>
        <HeroPoster accent={active.accent} faded={live} />
      </div>

      {/* The canvas is a sibling of the poster, not a child of it — the poster
          layer is aria-hidden and this one must not be, because it contains the
          focusable 3D control. Both share the same positioning class so they
          stay registered on top of one another. */}
      {showCanvas ? (
        <div className={STAGE_LAYER} style={stageStyle(isHero)}>
          <div className="pointer-events-auto absolute inset-0">
            <CanvasRoot
              accent={active.accent}
              reduced={mode === 'REDUCED'}
              scene={active.scene}
              progress={progress}
              interactive={isHero}
              visible={sceneVisible}
              onReady={handleReady}
            />
          </div>
        </div>
      ) : null}

      {/* Text-protection scrim. Measured rather than assumed: without it, body
          copy over the bright side of the bloom drops below 4.5:1. Responsive —
          see the .webgl-scrim rules in globals.css. */}
      <div aria-hidden="true" className="webgl-scrim absolute inset-0" />
    </div>
  );
}
