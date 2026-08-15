import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site.config';
import { projects } from '@/data';

/**
 * Sitemap. The site is one composed scroll, so the routes list is short — but
 * each showcase chapter is a real deep link with its own anchor, and listing
 * them lets a crawler understand the structure rather than seeing one page.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteConfig.url, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    ...projects.map((project) => ({
      url: `${siteConfig.url}/#project-${project.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: project.featured ? 0.8 : 0.6,
    })),
  ];
}
