import type { NextConfig } from 'next';
import bundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env['ANALYZE'] === 'true',
});

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Fail the production build on type errors rather than shipping them.
  // Next's default already does this; stated explicitly so a future
  // "just get it deployed" edit has to be deliberate. (Next 16 removed the
  // top-level `eslint` key — linting is a separate CI job, `npm run lint`.)
  typescript: { ignoreBuildErrors: false },

  // Trim the response surface.
  poweredByHeader: false,

  images: {
    // AVIF first — the largest project captures are photography-like and
    // AVIF beats WebP substantially on them. WebP is the fallback for the
    // small share of clients without AVIF decode.
    formats: ['image/avif', 'image/webp'],
    // The showcase renders the same capture at wildly different sizes
    // (chapter hero vs. STATIC-mode grid thumbnail), so keep a wide ladder.
    deviceSizes: [390, 640, 768, 1024, 1280, 1536, 1728, 1920, 2560],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 512],
  },

  experimental: {
    // three/drei/postprocessing are the heaviest imports in the tree.
    // optimizePackageImports rewrites barrel imports to deep ones at build
    // time, which is what keeps the WebGL chunk inside its size budget.
    optimizePackageImports: [
      'lucide-react',
      'motion',
      '@react-three/drei',
      '@react-three/postprocessing',
    ],
  },

  // R20 — the React Compiler stays off. Its memoization assumptions can
  // conflict with the imperative ref mutation GSAP and R3F depend on.
  // Re-evaluated with measurement in P18, not enabled speculatively.
};

export default withBundleAnalyzer(nextConfig);
