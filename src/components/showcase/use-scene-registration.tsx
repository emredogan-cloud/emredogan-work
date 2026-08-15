'use client';

import { useEffect, useRef } from 'react';
import { useSceneDirector, type SceneId } from '@/providers/scene-director';
import type { ChapterConfig } from '@/types/content';

/**
 * Registers a section's interest in a WebGL scene — ROADMAP §P12.1.
 *
 * This is the inversion that makes the one-canvas architecture work: a section
 * does not create 3D, it declares which scene should be live while it occupies
 * the viewport. The director resolves competing claims; the single canvas
 * renders the winner (R3).
 *
 * Two observers rather than one, because they answer different questions:
 *
 *  • IntersectionObserver — "is this section the current subject?" Cheap,
 *    off the main thread, and correct even inside pinned sections where
 *    offsetTop stops corresponding to scroll position.
 *  • A scroll listener writing to a ref — "how far through it are we?" This
 *    updates every frame and must never cause a render, so it writes to the
 *    director's progress ref rather than to state (§P18.7).
 */
export function useSceneRegistration(request: {
  readonly scene: SceneId;
  readonly accent: string;
  readonly weight: ChapterConfig['weight'] | 'hero';
}) {
  const ref = useRef<HTMLElement>(null);
  const { setActive, setProgress, reportVisibility } = useSceneDirector();
  const { scene, accent, weight } = request;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive({ scene, accent, weight });
        }
      },
      {
        // A thin band across the middle of the viewport: the negative top and
        // bottom margins collapse the root to roughly 10% of the viewport
        // height, and whatever crosses it is the current subject.
        //
        // The obvious alternative — requiring `intersectionRatio` above some
        // fraction — silently never fires here. Ratio is measured against the
        // *element's* area, and a chapter is taller than the viewport, so its
        // ratio is capped at (viewport / element) ≈ 0.4 and a 0.42 threshold
        // can never be met. The scene stayed on the hero for the whole page.
        threshold: 0,
        rootMargin: '-45% 0px -45% 0px',
      },
    );
    observer.observe(element);

    // A second, wider observer answers a different question: is this section
    // anywhere on screen at all? The narrow centre band above decides which
    // scene is the subject; this one decides whether the canvas should be
    // rendering, which matters once the reader is past the showcase and the
    // opaque sections cover it entirely.
    const visibilityId = `${scene}:${element.id || 'hero'}`;
    const presence = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) reportVisibility(visibilityId, entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '10% 0px 10% 0px' },
    );
    presence.observe(element);

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        const total = rect.height + window.innerHeight;
        const travelled = window.innerHeight - rect.top;
        setProgress(Math.min(1, Math.max(0, travelled / total)));
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      presence.disconnect();
      reportVisibility(visibilityId, false);
      window.removeEventListener('scroll', onScroll);
    };
  }, [scene, accent, weight, setActive, setProgress, reportVisibility]);

  return ref;
}
