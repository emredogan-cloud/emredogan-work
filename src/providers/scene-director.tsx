'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ChapterConfig } from '@/types/content';

/**
 * Scene director — ROADMAP §P10.1 and §P12.1, risk R3.
 *
 * The roadmap allows two ways to give nine chapters their own 3D while keeping
 * one WebGL context: drei `<View>` viewport scoping, or "a single scene graph
 * whose contents swap on scroll". This is the second.
 *
 * The canvas is one fixed, full-viewport element mounted once. Sections do not
 * own canvases — they *register interest* in a scene, and the director decides
 * which one is live. That inverts the usual arrangement (component owns its
 * canvas) and is the only reason the context count stays at exactly one no
 * matter how many chapters exist.
 *
 * Scroll progress is kept in a ref, not state. It updates every frame, and
 * putting it in state would re-render the entire section tree sixty times a
 * second (§P18.7).
 */

export type SceneId = ChapterConfig['scene'] | 'hero';

interface SceneRequest {
  readonly scene: SceneId;
  readonly accent: string;
  readonly weight: ChapterConfig['weight'] | 'hero';
}

interface SceneDirectorValue {
  readonly active: SceneRequest;
  /** Normalised progress through the active chapter, 0 → 1. Read in useFrame;
   *  never triggers a render. */
  readonly progress: React.RefObject<number>;
  readonly setActive: (request: SceneRequest) => void;
  readonly setProgress: (value: number) => void;
  /** True once the canvas has painted a frame — lets posters fade out. */
  readonly live: boolean;
  readonly setLive: (value: boolean) => void;
}

const HERO_SCENE: SceneRequest = { scene: 'hero', accent: '#ff3b00', weight: 'hero' };

const SceneDirectorContext = createContext<SceneDirectorValue | null>(null);

export function SceneDirectorProvider({ children }: { readonly children: ReactNode }) {
  const [active, setActiveState] = useState<SceneRequest>(HERO_SCENE);
  const [live, setLive] = useState(false);
  const progress = useRef(0);

  const setActive = useCallback((request: SceneRequest) => {
    setActiveState((current) =>
      current.scene === request.scene && current.accent === request.accent ? current : request,
    );
  }, []);

  const setProgress = useCallback((value: number) => {
    progress.current = value;
  }, []);

  const value = useMemo<SceneDirectorValue>(
    () => ({ active, progress, setActive, setProgress, live, setLive }),
    [active, setActive, setProgress, live],
  );

  return <SceneDirectorContext.Provider value={value}>{children}</SceneDirectorContext.Provider>;
}

export function useSceneDirector(): SceneDirectorValue {
  const ctx = useContext(SceneDirectorContext);
  if (!ctx) throw new Error('useSceneDirector must be used within <SceneDirectorProvider>.');
  return ctx;
}
