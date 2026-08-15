import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Flat config. `eslint-config-next@16` exports native flat-config arrays, so
 * they are spread directly — routing them through `FlatCompat` makes ESLint 10
 * try to JSON-serialise the plugin graph and die on a circular reference.
 */
export default tseslint.config(
  {
    ignores: [
      '.next/**',
      'out/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'next-env.d.ts',
      '.lighthouseci/**',
    ],
  },

  ...nextCoreWebVitals,
  ...nextTypeScript,

  // Typed linting for application source.
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [...tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // GSAP and R3F both have legitimate fire-and-forget calls; `void` marks
      // them as deliberate rather than forgotten.
      '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: true }],

      // ── R18 · one animation library ────────────────────────────────────
      // ── R10 · drei barrel imports pull the whole library into the bundle
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'framer-motion',
              message:
                'This project has no Motion dependency — the header was its only consumer and cost ~45 kB gzipped for two transitions that are now CSS. Scroll and reveal animation belongs to GSAP; component state and hover belong to CSS. See docs/performance.md.',
            },
            {
              name: 'motion',
              message:
                'This project has no Motion dependency — see the note on framer-motion above and docs/performance.md.',
            },
            {
              name: '@react-three/drei',
              message:
                'R10 — use a deep import (e.g. "@react-three/drei/core/OrbitControls"). The barrel entry point defeats tree-shaking and pulls the entire library into the WebGL chunk.',
            },
          ],
        },
      ],
    },
  },

  // ── R3 · exactly one WebGL context for the whole page ─────────────────
  // A second <Canvas> anywhere creates a second context. Browsers cap live
  // contexts (commonly 8–16) and silently kill the oldest, which presents as
  // earlier sections going black on scroll-back. The one legal <Canvas> lives
  // in src/components/webgl/canvas-root.tsx and is exempted below.
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/components/webgl/canvas-root.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXOpeningElement[name.name="Canvas"]',
          message:
            'R3 — only src/components/webgl/canvas-root.tsx may render <Canvas>. The entire site shares one WebGL context; render scenes into it through the scene director instead.',
        },
      ],
    },
  },

  /**
   * React Three Fiber's programming model is per-frame mutation of retained
   * GPU objects: `useFrame` writes directly into geometries, materials,
   * uniforms and transform matrices that were created once in `useMemo`.
   * That is not incidental — allocating fresh objects each frame would defeat
   * the entire point of a retained-mode renderer and would garbage-collect the
   * frame budget away.
   *
   * `react-hooks/immutability` models the React Compiler's assumption that
   * memoized values are frozen, which those objects deliberately are not. The
   * rule is therefore switched off for the WebGL tree only — the same
   * conclusion ROADMAP R20 reaches about the compiler itself, applied at lint
   * level. It remains on everywhere else, where it is correct.
   */
  {
    files: ['src/components/webgl/**/*.tsx'],
    rules: {
      'react-hooks/immutability': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },

  /**
   * R9 requires the experience mode to resolve in `useEffect` only: the server
   * and the first client paint must emit identical markup, and capability
   * (WebGL2, pointer type, viewport, stored preference) is unknowable until
   * after mount.
   *
   * `react-hooks/set-state-in-effect` would have that state derived during
   * render instead — which reintroduces exactly the hydration mismatch R9
   * exists to prevent. The locked architectural decision wins; the rule is
   * disabled for providers only, where the post-mount upgrade is the point.
   */
  {
    files: ['src/providers/**/*.tsx'],
    rules: {
      'react-hooks/set-state-in-effect': 'off',
    },
  },

  /**
   * Playwright fixtures take a parameter named `use`, which the React hooks
   * rule reads as a call to React's `use()` hook in a non-component function.
   * It is a name collision, not a rules-of-hooks violation — there is no React
   * in these files at all.
   */
  {
    files: ['tests/e2e/**/*.ts'],
    rules: {
      'react-hooks/rules-of-hooks': 'off',
    },
  },

  // Config files, scripts and tests are not in the typed project.
  {
    files: ['*.{mjs,ts}', 'scripts/**/*.mjs', 'tests/**/*.{ts,tsx}'],
    ...tseslint.configs.disableTypeChecked,
  },

  // Config files legitimately default-export an object literal.
  {
    files: ['*.config.mjs', 'postcss.config.mjs', 'prettier.config.mjs'],
    rules: { 'import/no-anonymous-default-export': 'off' },
  },

  prettier,
);
