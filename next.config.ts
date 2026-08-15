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
  // Re-evaluated with measurement, not enabled speculatively.

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Two years, with preload eligibility. Vercel already sets HSTS on
          // the apex; stating it here keeps the policy in the repository
          // rather than in a dashboard nobody reads.
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            // Nothing on this site uses any of these, so they are all denied.
            key: 'Permissions-Policy',
            value:
              'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
          },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // 'unsafe-inline' for styles is required: GSAP writes inline
              // styles on every tweened element, and next/font injects an
              // inline <style>. A nonce cannot cover runtime-generated style
              // attributes, so this is a documented, deliberate exception
              // rather than an oversight. Scripts get no such exception.
              "style-src 'self' 'unsafe-inline'",
              // next/font self-hosts, so no external font origin is needed.
              "font-src 'self' data:",
              "img-src 'self' data: blob:",
              // blob: is required for the WebGL worker/shader pipeline.
              "script-src 'self' 'unsafe-inline' blob:",
              "connect-src 'self' https://api.resend.com https://vitals.vercel-insights.com",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "object-src 'none'",
              'upgrade-insecure-requests',
            ].join('; '),
          },
        ],
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
