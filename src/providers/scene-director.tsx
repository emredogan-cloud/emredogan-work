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
 * The roadmap allows two ways to give eight chapters their own 3D while keeping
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
  /**
   * Whether any scene-owning section is on screen.
   *
   * Everything below the showcase paints an opaque background, so once the
   * reader is past it the fixed canvas is completely covered. Rendering then
   * costs main-thread time for pixels nobody sees.
   */
  readonly sceneVisible: boolean;
  /** Called by useSceneRegistration as sections enter and leave. */
  readonly reportVisibility: (id: string, onScreen: boolean) => void;
}

const HERO_SCENE: SceneRequest = { scene: 'hero', accent: '#ff3b00', weight: 'hero' };

const SceneDirectorContext = createContext<SceneDirectorValue | null>(null);

export function SceneDirectorProvider({ children }: { readonly children: ReactNode }) {
  const [active, setActiveState] = useState<SceneRequest>(HERO_SCENE);
  const [live, setLive] = useState(false);
  const [sceneVisible, setSceneVisible] = useState(true);
  const progress = useRef(0);
  // A set rather than a counter: observers can report the same section twice
  // (initial callback plus a threshold crossing), and a counter would drift
  // negative and permanently disable rendering.
  const onScreen = useRef<Set<string>>(new Set());

  const setActive = useCallback((request: SceneRequest) => {
    setActiveState((current) =>
      current.scene === request.scene && current.accent === request.accent ? current : request,
    );
  }, []);

  const setProgress = useCallback((value: number) => {
    progress.current = value;
  }, []);

  const reportVisibility = useCallback((id: string, visible: boolean) => {
    if (visible) onScreen.current.add(id);
    else onScreen.current.delete(id);
    setSceneVisible(onScreen.current.size > 0);
  }, []);

  const value = useMemo<SceneDirectorValue>(
    () => ({
      active,
      progress,
      setActive,
      setProgress,
      live,
      setLive,
      sceneVisible,
      reportVisibility,
    }),
    [active, setActive, setProgress, live, sceneVisible, reportVisibility],
  );

  return <SceneDirectorContext.Provider value={value}>{children}</SceneDirectorContext.Provider>;
}

export function useSceneDirector(): SceneDirectorValue {
  const ctx = useContext(SceneDirectorContext);
  if (!ctx) throw new Error('useSceneDirector must be used within <SceneDirectorProvider>.');
  return ctx;
}
