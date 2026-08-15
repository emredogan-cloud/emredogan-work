/**
 * Single source of truth for anything that needs the site's identity or
 * origin. SEO metadata, JSON-LD, sitemap, robots and OG images all read from
 * here so the production domain appears in exactly one place.
 */

/**
 * Canonical production origin.
 *
 * `emredogan.work` (apex) is canonical; `www` redirects to it. Vercel sets
 * VERCEL_ENV/VERCEL_URL on preview deployments, where using the production
 * origin would make previews advertise canonical URLs pointing at production
 * and invite the wrong page into the index.
 */
function resolveSiteUrl(): string {
  const explicit = process.env['NEXT_PUBLIC_SITE_URL'];
  if (explicit) return explicit.replace(/\/$/, '');

  const vercelEnv = process.env['VERCEL_ENV'];
  const vercelUrl = process.env['VERCEL_URL'];
  if (vercelEnv && vercelEnv !== 'production' && vercelUrl) {
    return `https://${vercelUrl}`;
  }

  return 'https://emredogan.work';
}

export const siteConfig = {
  name: 'Emre Doğan',
  shortName: 'Emre Doğan',
  title: 'Emre Doğan — Cloud & AI Systems Engineer',
  titleTemplate: '%s — Emre Doğan',
  description:
    'Cloud and AI systems engineer. I build production systems where the language model is the least trustworthy component and the architecture is what makes the result safe to ship.',
  url: resolveSiteUrl(),
  locale: 'en_US',
  themeColor: { dark: '#0a0a0b', light: '#f4f1ea' },
  author: {
    name: 'Emre Doğan',
    email: 'emre30283@gmail.com',
    github: 'https://github.com/emredogan-cloud',
    location: 'Adana, Türkiye',
  },
  keywords: [
    'Cloud Architect',
    'AI Systems Engineer',
    'AWS',
    'Terraform',
    'Next.js',
    'Flutter',
    'Serverless',
    'FinOps',
    'Emre Doğan',
  ],
  /**
   * Only the production deployment may be indexed. Preview deployments share
   * the same content on a different origin, which is a duplicate-content
   * problem if a crawler reaches one. Local development is unreachable, so
   * treating it as non-indexable costs nothing and keeps the rule to one line.
   */
  indexable: process.env['VERCEL_ENV'] === 'production',
} as const;

export type SiteConfig = typeof siteConfig;
