/**
 * The hero poster — ROADMAP §P10.2 and §10.9.
 *
 * Three jobs, all of them load-bearing:
 *
 *  1. It is the LCP element. It renders in the server HTML with no JavaScript,
 *     so Largest Contentful Paint is recorded long before the WebGL runtime is
 *     even fetched.
 *  2. It is the STATIC-mode composition. On a device with no WebGL2 this is
 *     the permanent visual, so it has to stand on its own rather than look
 *     like a placeholder waiting for something better.
 *  3. It is the failure path. Context creation failure or `webglcontextlost`
 *     simply leaves this in place — no error UI, no console noise (§10.9).
 *
 * Drawn as inline SVG rather than a raster: it costs no network request, is
 * resolution-independent, and can be tinted by the accent prop, which a
 * pre-rendered AVIF could not.
 */
export function HeroPoster({
  accent,
  faded = false,
}: {
  readonly accent: string;
  readonly faded?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 transition-opacity duration-1000"
      style={{
        opacity: faded ? 0 : 1,
        transitionTimingFunction: 'var(--ease-cinematic)',
      }}
    >
      <svg
        viewBox="0 0 800 800"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        role="presentation"
      >
        <defs>
          <radialGradient id="poster-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.44" />
            <stop offset="45%" stopColor={accent} stopOpacity="0.12" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="poster-edge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.6" />
            <stop offset="100%" stopColor="#4060ff" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* The same idea as the live scene, held still: a soft probabilistic
            core inside an exact geodesic cage. */}
        <circle cx="400" cy="400" r="300" fill="url(#poster-core)" />

        <g
          stroke="url(#poster-edge)"
          strokeWidth="1.1"
          fill="none"
          opacity="0.55"
          transform="translate(400 400)"
        >
          {/* Icosahedral edge projection, drawn as three orthogonal golden
              rectangles plus a bounding circle — the classic construction. */}
          <circle r="196" />
          <ellipse rx="196" ry="121" />
          <ellipse rx="121" ry="196" />
          <ellipse rx="196" ry="121" transform="rotate(60)" />
          <ellipse rx="196" ry="121" transform="rotate(-60)" />
          <polygon points="0,-196 170,98 -170,98" />
          <polygon points="0,196 170,-98 -170,-98" />
        </g>

        {/* Measurement ticks — the instrumentation motif that runs through the
            rest of the page, so the poster belongs to the same system. */}
        <g stroke={accent} strokeWidth="1.5" opacity="0.3">
          <line x1="60" y1="400" x2="104" y2="400" />
          <line x1="696" y1="400" x2="740" y2="400" />
          <line x1="400" y1="60" x2="400" y2="104" />
          <line x1="400" y1="696" x2="400" y2="740" />
        </g>
      </svg>
    </div>
  );
}
