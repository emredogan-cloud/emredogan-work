import { siteConfig } from '@/config/site.config';
import { founder, projects, skillGroups, socials } from '@/data';

/**
 * Structured data — ROADMAP §P16.6.
 *
 * Built from the same data layer the page renders, so the markup and the
 * structured data cannot describe different things. Everything is
 * server-rendered into <head>.
 */

type JsonLd = Record<string, unknown>;

export function personJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteConfig.url}/#person`,
    name: founder.name,
    givenName: 'Emre',
    familyName: 'Doğan',
    url: siteConfig.url,
    email: `mailto:${founder.email}`,
    jobTitle: founder.role,
    description: siteConfig.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Adana',
      addressCountry: 'TR',
    },
    sameAs: socials.filter((s) => !s.href.startsWith('mailto:')).map((s) => s.href),
    knowsAbout: skillGroups.flatMap((group) => group.skills.map((skill) => skill.label)),
    // Deliberately absent: alumniOf, worksFor, award, hasCredential.
    // No evidence supports any of them, and asserting them in structured data
    // is exactly as false as printing them on the page.
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteConfig.url}/#website`,
    url: siteConfig.url,
    name: siteConfig.name,
    description: siteConfig.description,
    inLanguage: 'en',
    publisher: { '@id': `${siteConfig.url}/#person` },
  };
}

/** One CreativeWork per project, so each showcase chapter is independently
 *  describable to a crawler that never runs the WebGL layer. */
export function projectsJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${siteConfig.url}/#projects`,
    name: 'Selected work',
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'SoftwareApplication',
        '@id': `${siteConfig.url}/#project-${project.slug}`,
        name: project.name,
        description: project.tagline,
        applicationCategory: 'DeveloperApplication',
        author: { '@id': `${siteConfig.url}/#person` },
        ...(project.links.find((l) => l.kind === 'live')?.href
          ? { url: project.links.find((l) => l.kind === 'live')?.href }
          : {}),
        ...(project.links.find((l) => l.kind === 'repo')?.href
          ? { codeRepository: project.links.find((l) => l.kind === 'repo')?.href }
          : {}),
      },
    })),
  };
}

export function breadcrumbJsonLd(
  trail: readonly { readonly name: string; readonly path: string }[],
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${siteConfig.url}${crumb.path}`,
    })),
  };
}
