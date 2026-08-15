'use client';

import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { ExperienceModeProvider } from './experience-mode';
import { LenisProvider } from './lenis';
import { SceneDirectorProvider } from './scene-director';

/**
 * Provider composition — ROADMAP §P5.2.
 *
 * The order is not stylistic. Each layer depends on the one outside it:
 *
 *   ThemeProvider          paints before anything measures colour
 *     ExperienceModeProvider   resolves capability — everything below branches on it
 *       MotionConfig             Motion's own reduced-motion handling
 *         LenisProvider            must know the mode before deciding to exist
 *           children                 WebGL mounts inside, after all of the above
 *
 * Getting this backwards means Lenis initialises before the mode is known and
 * has to be torn down and rebuilt on the first frame, which is visible.
 */
export function Providers({ children }: { readonly children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
      storageKey="ed.theme"
    >
      <ExperienceModeProvider>
        <LenisProvider>
          <SceneDirectorProvider>{children}</SceneDirectorProvider>
        </LenisProvider>
      </ExperienceModeProvider>
    </ThemeProvider>
  );
}
