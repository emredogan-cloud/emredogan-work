'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei/core/OrbitControls';
import { EffectComposer } from '@react-three/postprocessing';
import { Bloom, ChromaticAberration, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { HeroScene } from './hero-scene';
import { ChapterScene } from './scenes/chapter-scenes';
import type { SceneId } from '@/providers/scene-director';

/**
 * THE single WebGL context for the entire site — ROADMAP §P10.1, risk R3.
 *
 * This is the only file permitted to render <Canvas>; eslint.config.mjs
 * enforces that with a no-restricted-syntax rule. The reason is not tidiness:
 * browsers cap live WebGL contexts (commonly 8–16) and silently kill the
 * oldest when the cap is exceeded. With a hero, eight project chapters and a
 * certificates scene, one canvas each would blow straight through it, and the
 * failure presents as earlier sections going black on scroll-back —
 * intermittent, hard to reproduce, and fatal on a portfolio.
 */

/** Damped pointer, shared with the scene. A ref rather than state, because
 *  pointer movement must never trigger a React re-render (§P18.7). */
function usePointerRig() {
  const pointer = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return { pointer, target };
}

/** Damps the raw pointer inside the render loop so the scene never sees a
 *  jittery value, and so the smoothing runs on the shared GSAP-driven frame
 *  rather than a private listener. */
function PointerDamper({
  pointer,
  target,
}: {
  readonly pointer: React.RefObject<{ x: number; y: number }>;
  readonly target: React.RefObject<{ x: number; y: number }>;
}) {
  useThree();
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const p = pointer.current;
      const t = target.current;
      if (p && t) {
        p.x += (t.x - p.x) * 0.06;
        p.y += (t.y - p.y) * 0.06;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pointer, target]);
  return null;
}

/**
 * Shader warmup — R5, R19.
 *
 * Compiling materials lazily produces multi-hundred-millisecond main-thread
 * stalls exactly when the user first interacts. `renderer.compile()` forces
 * compilation up front, during the mount window while attention is elsewhere,
 * and `KHR_parallel_shader_compile` lets the driver do it off-thread where
 * available.
 */
function ShaderWarmup({ onReady }: { readonly onReady?: (() => void) | undefined }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    gl.getContext().getExtension('KHR_parallel_shader_compile');
    gl.compile(scene, camera);
    // Signal readiness from an effect rather than from Canvas' `onCreated`.
    // onCreated runs while the renderer is still being constructed, so a
    // setState from it can be dropped; an effect is guaranteed to run after
    // commit, which is what the poster cross-fade depends on.
    onReady?.();
  }, [gl, scene, camera, onReady]);
  return null;
}

/** Reports context loss so the poster can take over without an error UI. */
function ContextGuard({ onLost }: { readonly onLost: () => void }) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    const handle = (e: Event) => {
      // Preventing the default keeps the browser willing to restore the
      // context later rather than treating it as permanently gone.
      e.preventDefault();
      onLost();
    };
    canvas.addEventListener('webglcontextlost', handle);
    return () => canvas.removeEventListener('webglcontextlost', handle);
  }, [gl, onLost]);
  return null;
}

/**
 * Crossfades between chapter scenes.
 *
 * Mounting the next scene while the previous one is still fading would double
 * the live geometry for the duration of the transition, so instead the group's
 * scale and the composer's exposure carry the change and only one scene tree
 * exists at any moment. The visual continuity comes from the camera and the
 * effect chain persisting across the swap — the context is never torn down,
 * which is exactly what the one-canvas architecture buys (§P13.3).
 */
function SceneSwitcher({
  scene,
  accent,
  progress,
  reduced,
  pointer,
}: {
  readonly scene: SceneId;
  readonly accent: string;
  readonly progress: React.RefObject<number>;
  readonly reduced: boolean;
  readonly pointer: React.RefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  // Which scene is *rendered* is state, not a ref. An earlier version kept it
  // in a ref and read it during render, which meant React had no idea the
  // scene had changed — the swap only appeared whenever something unrelated
  // happened to re-render. The fade amount stays a ref because it changes
  // every frame and must never trigger a render.
  const [displayed, setDisplayed] = useState<SceneId>(scene);
  const fade = useRef(1);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (displayed !== scene) {
      // Fade the outgoing scene out, swap at zero, fade the new one in — so
      // only one scene tree is ever live and the geometry count never doubles
      // mid-transition (R8).
      fade.current = Math.max(0, fade.current - delta * 3.4);
      if (fade.current <= 0.001) setDisplayed(scene);
    } else {
      fade.current = Math.min(1, fade.current + delta * 2.4);
    }

    const eased = fade.current * fade.current * (3 - 2 * fade.current);
    group.scale.setScalar(0.86 + eased * 0.14);
    group.visible = eased > 0.01;
  });

  return (
    <group ref={groupRef}>
      {displayed === 'hero' ? (
        <HeroScene pointer={pointer} accent={accent} />
      ) : (
        <ChapterScene scene={displayed} accent={accent} progress={progress} reduced={reduced} />
      )}
    </group>
  );
}

/**
 * Stops the render loop when nothing can see it.
 *
 * The scene is a fixed layer behind the page, so once the reader is into the
 * opaque sections below the showcase it is completely covered — and a hidden
 * tab can see even less. Rendering either case is pure main-thread cost for
 * zero pixels, and it is exactly the cost Lighthouse charges to Total Blocking
 * Time.
 *
 * This is not a fidelity reduction (§1.4): when the scene is visible it renders
 * at full quality. It only declines to draw frames nobody is looking at.
 */
function RenderGate({ active }: { readonly active: boolean }) {
  const { invalidate, setFrameloop } = useThree();

  useEffect(() => {
    const apply = () => {
      const visible = active && document.visibilityState === 'visible';
      setFrameloop(visible ? 'always' : 'never');
      // One frame on resume, so the canvas is never stale for a beat.
      if (visible) invalidate();
    };
    apply();
    document.addEventListener('visibilitychange', apply);
    return () => document.removeEventListener('visibilitychange', apply);
  }, [active, invalidate, setFrameloop]);

  return null;
}

interface CanvasRootProps {
  readonly accent: string;
  readonly reduced: boolean;
  readonly scene: SceneId;
  readonly progress: React.RefObject<number>;
  readonly interactive: boolean;
  /** False once the scene is fully occluded by the opaque sections. */
  readonly visible: boolean;
  readonly onReady?: () => void;
}

export default function CanvasRoot({
  accent,
  reduced,
  scene,
  progress,
  interactive,
  visible,
  onReady,
}: CanvasRootProps) {
  const { pointer, target } = usePointerRig();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [failed, setFailed] = useState(false);

  /**
   * §10.6 / R12 — rotation is a primary interaction, so the canvas is a
   * control and is built as one. Arrow keys rotate, Home resets. This satisfies
   * WCAG 2.5.7 by *adding* a pointer-free path, never by limiting the free
   * rotation that §1.2 locks in.
   */
  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const step = e.shiftKey ? 0.28 : 0.11;

    // OrbitControls exposes orientation through the spherical getters/setters
    // rather than a rotate-by delta, so each key reads the current angle and
    // writes an offset one. Damping then carries the move, which is why arrow
    // rotation feels the same as dragging rather than stepping.
    switch (e.key) {
      case 'ArrowLeft':
        controls.setAzimuthalAngle(controls.getAzimuthalAngle() - step);
        break;
      case 'ArrowRight':
        controls.setAzimuthalAngle(controls.getAzimuthalAngle() + step);
        break;
      case 'ArrowUp':
        controls.setPolarAngle(controls.getPolarAngle() - step);
        break;
      case 'ArrowDown':
        controls.setPolarAngle(controls.getPolarAngle() + step);
        break;
      case 'Home':
        controls.reset();
        break;
      default:
        return;
    }
    e.preventDefault();
    controls.update();
  }, []);

  if (failed) return null;

  return (
    <div
      // Focusable, named, and documented for screen readers — the three things
      // that turn a canvas into an operable control rather than a decoration
      // that happens to respond to drags.
      tabIndex={0}
      role="application"
      aria-label="Interactive 3D object. Drag to rotate, or use the arrow keys."
      onKeyDown={onKeyDown}
      // Vertical touch drag must scroll the page rather than being swallowed by
      // the canvas, so Lenis is told to keep its hands off this subtree
      // (§P10.6). The page never traps scroll.
      data-lenis-prevent
      className="focus-visible:ring-signal absolute inset-0 outline-none focus-visible:ring-4"
    >
      <Canvas
        // §10.3 — full fidelity. DPR is capped at 2 only because above 2 is
        // invisible and quadratically expensive, not as a quality concession.
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          // Correct colour management and tone mapping are what stop the
          // bloom pass from blowing the accent out to white.
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ position: [0, 0, 5.4], fov: 42, near: 0.1, far: 100 }}
        // REDUCED renders exactly one frame and then stops — a static
        // composition with no RAF loop running at all (§7).
        frameloop={reduced ? 'demand' : 'always'}
        onCreated={({ gl }) => {
          gl.setClearAlpha(0);
        }}
        // Explicit shadow-map type. `shadows` on its own selects
        // PCFSoftShadowMap, which three@0.185 deprecates and warns about on
        // every mount — and the console-cleanliness bar (§22.3) counts that.
        shadows={{ type: THREE.PCFShadowMap }}
      >
        <ContextGuard onLost={() => setFailed(true)} />
        {/* REDUCED already renders a single frame; the gate governs the rest. */}
        {!reduced ? <RenderGate active={visible} /> : null}
        <ShaderWarmup onReady={onReady} />
        {!reduced ? <PointerDamper pointer={pointer} target={target} /> : null}

        {/* Lighting rig: ambient fill + directional key + accent point. */}
        <ambientLight intensity={0.28} />
        <directionalLight
          position={[4, 6, 5]}
          intensity={2.1}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <pointLight position={[-4, -2, 3]} intensity={22} color={accent} distance={14} decay={2} />
        <pointLight position={[3, -3, -4]} intensity={12} color="#4060ff" distance={16} decay={2} />

        <Suspense fallback={null}>
          <SceneSwitcher
            scene={scene}
            accent={accent}
            progress={progress}
            reduced={reduced}
            pointer={pointer}
          />
        </Suspense>

        {/* §1.2 — OrbitControls is a locked core feature. Free rotation on
            every axis: no polar clamp, no azimuth limit. Zoom and pan off, so
            the composition cannot be destroyed by a stray scroll or drag.
            Rotation stays enabled while the hero is the subject; inside the
            showcase the camera belongs to the chapter choreography, so manual
            rotation is released rather than fighting the scroll timeline. */}
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enabled={interactive}
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.045}
          rotateSpeed={0.55}
          autoRotate={!reduced}
          autoRotateSpeed={0.42}
        />

        {/* §10.3 — post-processing is on by default on the FULL path. Skipped
            entirely under REDUCED, where a single frame needs no composer and
            the extra render targets would be pure cost. */}
        {!reduced ? (
          <EffectComposer multisampling={4}>
            <Bloom intensity={0.62} luminanceThreshold={0.22} luminanceSmoothing={0.9} mipmapBlur />
            <ChromaticAberration
              offset={[0.0006, 0.0009]}
              blendFunction={BlendFunction.NORMAL}
              radialModulation={false}
              modulationOffset={0}
            />
            <Noise opacity={0.032} blendFunction={BlendFunction.OVERLAY} />
            <Vignette eskil={false} offset={0.22} darkness={0.82} />
          </EffectComposer>
        ) : null}
      </Canvas>
    </div>
  );
}
