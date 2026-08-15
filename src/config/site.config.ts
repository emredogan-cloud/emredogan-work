/**
 * Single source of truth for anything that needs the site's identity or
 * origin. SEO metadata, JSON-LD, sitemap, robots and OG images all read from
 * here so the production domain appears in exactly one place.
 */

/**
 * Canonical production origin.
 *
 * `www.emredogan.work` is canonical and `emredogan.work` issues a permanent
 * 308 to it — that redirect is configured at the Vercel project level and is
 * the standard, SEO-correct arrangement.
 *
 * The canonical here must match the origin that actually *serves*, not the one
 * the domain is colloquially called. Pointing canonical tags at the bare apex
 * while the apex redirects away produces a redirect/canonical conflict: a
 * crawler follows apex → www, finds a canonical pointing back to apex, follows
 * it again, and the signals argue with each other.
 *
 * To make the bare apex canonical instead, flip the primary domain in Vercel →
 * Project → Domains (the CLI cannot change redirect direction) and change this
 * one constant. Nothing else needs to move: every canonical URL, the sitemap,
 * robots, JSON-LD and the OG tags all derive from here.
 *
 * Preview deployments deliberately advertise their own origin — using the
 * production one there would invite the wrong page into the index.
 */
function resolveSiteUrl(): string {
  const explicit = process.env['NEXT_PUBLIC_SITE_URL'];
  if (explicit) return explicit.replace(/\/$/, '');

  const vercelEnv = process.env['VERCEL_ENV'];
  const vercelUrl = process.env['VERCEL_URL'];
  if (vercelEnv && vercelEnv !== 'production' && vercelUrl) {
    return `https://${vercelUrl}`;
  }

  return 'https://www.emredogan.work';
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
