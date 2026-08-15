import { ImageResponse } from 'next/og';
import { founder } from '@/data';

export const alt = 'Emre Doğan — Cloud & AI Systems Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Open Graph card, generated from the data layer at request time.
 *
 * Written in the site's own visual language — near-black ground, hard rules,
 * monospace instrumentation, one signal accent — so a shared link looks like
 * the page it points at. next/og runs a small subset of CSS, so this uses
 * flexbox and explicit colours rather than the site's tokens.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#0a0a0b',
        padding: '72px',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 20, height: 20, backgroundColor: '#ff3b00' }} />
        <div
          style={{
            color: '#6a6862',
            fontSize: 22,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
          }}
        >
          emredogan.work
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            color: '#f4f1ea',
            fontSize: 132,
            fontWeight: 900,
            letterSpacing: '-0.055em',
            lineHeight: 0.9,
            display: 'flex',
          }}
        >
          EMRE DOĞAN
        </div>
        <div
          style={{
            color: '#ff3b00',
            fontSize: 40,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            marginTop: 20,
            display: 'flex',
          }}
        >
          {founder.role}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          borderTop: '2px solid #24242b',
          paddingTop: 32,
          justifyContent: 'space-between',
          color: '#9a978e',
          fontSize: 24,
        }}
      >
        <div style={{ display: 'flex' }}>Models hallucinate. Types and tests don’t.</div>
        <div style={{ display: 'flex' }}>Adana, TR</div>
      </div>
    </div>,
    { ...size },
  );
}
