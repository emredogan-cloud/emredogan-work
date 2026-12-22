import { describe, expect, it } from 'vitest';
import {
  credentials,
  getCredentialsByKind,
  getFeaturedProjects,
  getPortfolioStats,
  getProjectBySlug,
  getProjectsByTech,
  getShowcaseChapters,
  getSortedTimeline,
  projects,
  resolveStack,
  techStack,
} from '@/data';

describe('project selectors', () => {
  it('returns every project in showcase order', () => {
    const chapters = getShowcaseChapters();
    expect(chapters).toHaveLength(projects.length);
    const orders = chapters.map((c) => c.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  it('featured projects are a subset, all flagged featured', () => {
    const featured = getFeaturedProjects();
    expect(featured.length).toBeGreaterThan(0);
    expect(featured.length).toBeLessThanOrEqual(projects.length);
    expect(featured.every((p) => p.featured)).toBe(true);
  });

  it('finds a project by slug and returns undefined for an unknown one', () => {
    expect(getProjectBySlug('cloud-waste-hunter')?.name).toBe('Cloud Waste Hunter');
    expect(getProjectBySlug('does-not-exist')).toBeUndefined();
  });

  it('filters by technology', () => {
    const flutterProjects = getProjectsByTech('flutter');
    expect(flutterProjects.length).toBeGreaterThan(0);
    expect(flutterProjects.every((p) => p.stack.includes('flutter'))).toBe(true);
    expect(getProjectsByTech('cobol')).toHaveLength(0);
  });
});

describe('content integrity', () => {
  it('every project slug is unique and ASCII-safe (R14)', () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      // Two source directories contain Turkish characters. Deriving a slug
      // from them programmatically is exactly how the dotted İ breaks routes,
      // so slugs are hand-written and this asserts they stayed that way.
      expect(slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('every referenced technology exists in the taxonomy', () => {
    const known = new Set(techStack.map((t) => t.id));
    for (const project of projects) {
      for (const tech of project.stack) {
        expect(known.has(tech), `${project.slug} references unknown tech "${tech}"`).toBe(true);
      }
    }
  });

  it('resolveStack returns a full record per id, in order', () => {
    const resolved = resolveStack(['typescript', 'terraform']);
    expect(resolved.map((t) => t.id)).toEqual(['typescript', 'terraform']);
    expect(resolved[0]?.label).toBe('TypeScript');
  });

  it('every project has all four narrative beats and a hook', () => {
    for (const project of projects) {
      expect(project.narrativeHook.length).toBeGreaterThan(20);
      expect(project.beats.problem.length).toBeGreaterThan(20);
      expect(project.beats.architecture.length).toBeGreaterThan(20);
      expect(project.beats.innovation.length).toBeGreaterThan(20);
      expect(project.beats.outcome.length).toBeGreaterThan(20);
    }
  });

  it('every project carries an honest status note', () => {
    for (const project of projects) {
      expect(project.statusNote.length).toBeGreaterThan(15);
    }
  });

  it('only projects with a live link are marked live', () => {
    // Guards the accuracy rule: "live" is a claim a stranger can check, so it
    // must be backed by a URL rather than by optimism.
    for (const project of projects) {
      if (project.status === 'live') {
        expect(project.links.some((l) => l.kind === 'live')).toBe(true);
      }
    }
  });

  it('every external link is https', () => {
    for (const project of projects) {
      for (const link of project.links) {
        expect(link.href.startsWith('https://')).toBe(true);
      }
    }
  });
});

describe('credentials', () => {
  it('claims no certification that is not actually held', () => {
    // The research finding was that no third-party certification exists. If
    // one is ever earned it gets kind:"earned" and this test documents the
    // change deliberately rather than letting a claim slip in unnoticed.
    expect(getCredentialsByKind('earned')).toHaveLength(0);
  });

  it('separates targets from verifiable work', () => {
    expect(getCredentialsByKind('target').length).toBeGreaterThan(0);
    expect(getCredentialsByKind('shipped').length).toBeGreaterThan(0);
  });

  it('no target carries a credential id', () => {
    for (const credential of getCredentialsByKind('target')) {
      expect(credential.credentialId).toBeNull();
    }
  });

  it('every credential id is unique', () => {
    const ids = credentials.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('aggregates', () => {
  it('computes stats from the data rather than hardcoding them', () => {
    const stats = getPortfolioStats();
    expect(stats.projects).toBe(projects.length);
    expect(stats.technologies).toBe(techStack.length);
    expect(stats.live).toBe(projects.filter((p) => p.status === 'live').length);
    expect(stats.commits).toBeGreaterThan(1000);
  });

  it('sorts the timeline newest first', () => {
    const sorted = getSortedTimeline();
    const starts = sorted.map((e) => e.start);
    expect(starts).toEqual([...starts].sort().reverse());
  });
});
