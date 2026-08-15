'use client';

/**
 * Film grain overlay.
 *
 * An inline SVG feTurbulence rather than a raster tile: no network request, no
 * cache entry, and it scales to any viewport without tiling artefacts. Sits
 * above everything at very low opacity to take the digital flatness off the
 * large flat colour fields the direction relies on.
 *
 * `data-grain` lets the forced-colors rule in globals.css strip it entirely,
 * where it would otherwise become visible noise over the UA palette.
 */
export function Grain() {
  return (
    <div
      data-grain
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] mix-blend-overlay"
      style={{ opacity: 'var(--grain-opacity)' }}
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <filter id="site-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves={3}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#site-grain)" />
      </svg>
    </div>
  );
}
