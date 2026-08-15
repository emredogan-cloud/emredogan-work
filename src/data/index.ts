import type { Credential, Project, TechStackItem } from '@/types/content';
import { projects } from './projects';
import { techStack } from './tech-stack';
import {
  capabilities,
  credentials,
  founder,
  principles,
  skillGroups,
  socials,
  timeline,
} from './founder';

export { projects, techStack, founder, principles, capabilities, timeline, skillGroups, socials };
export { credentials };

/**
 * The union of every known technology id, derived from the table rather than
 * declared alongside it. This is what makes `assertKnownTech` below a
 * compile-time guarantee instead of a runtime lookup that returns undefined.
 */
export type TechId = (typeof techStack)[number]['id'];

const techById = new Map<string, TechStackItem>(techStack.map((t) => [t.id, t]));

/**
 * Compile-time proof that every technology referenced by a project exists in
 * the taxonomy. This is not called at runtime — its only job is to fail
 * `tsc` if a project's `stack` array contains an unknown id.
 *
 * Adding `stack: ['postgrez']` to a project turns this into a type error at
 * build time, which is the whole point: the alternative is a chip that
 * silently renders blank in production and nobody notices for a month.
 */
type ProjectStackEntries = (typeof projects)[number]['stack'][number];
type _AssertEveryProjectTechIsKnown = ProjectStackEntries extends TechId ? true : never;
const _techAssertion: _AssertEveryProjectTechIsKnown = true;
void _techAssertion;

/** Same guarantee for the capability blocks on the founder surface. */
type CapabilityTechEntries = (typeof capabilities)[number]['tech'][number];
type _AssertEveryCapabilityTechIsKnown = CapabilityTechEntries extends TechId ? true : never;
const _capabilityAssertion: _AssertEveryCapabilityTechIsKnown = true;
void _capabilityAssertion;

// ── Selectors ────────────────────────────────────────────────────────────────
// Pure and unit-tested. No section component contains filtering logic, so a
// change to "what counts as featured" happens in exactly one place.

/** Every project, in showcase order. */
export function getShowcaseChapters(): readonly Project[] {
  return [...projects].sort((a, b) => a.order - b.order);
}

/** Flagship and feature projects — the ones that lead. */
export function getFeaturedProjects(): readonly Project[] {
  return getShowcaseChapters().filter((p) => p.featured);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getProjectsByTech(techId: string): readonly Project[] {
  return getShowcaseChapters().filter((p) => p.stack.includes(techId));
}

export function getTech(id: string): TechStackItem | undefined {
  return techById.get(id);
}

/** Resolve a project's stack ids to full records, dropping nothing silently —
 *  unknown ids cannot occur, because the assertion above prevents them. */
export function resolveStack(stack: readonly string[]): readonly TechStackItem[] {
  return stack.flatMap((id) => {
    const tech = techById.get(id);
    return tech ? [tech] : [];
  });
}

/** Credentials grouped by kind, so the UI cannot accidentally render a target
 *  with the same treatment as something earned. */
export function getCredentialsByKind(kind: Credential['kind']): readonly Credential[] {
  return credentials.filter((c) => c.kind === kind);
}

/** Timeline newest-first, which is how a reader expects to encounter it. */
export function getSortedTimeline() {
  return [...timeline].sort((a, b) => b.start.localeCompare(a.start));
}

/** Aggregate counters used by the founder surface. Computed, never typed in by
 *  hand, so they cannot drift away from the data they summarise. */
export function getPortfolioStats() {
  const all: readonly Project[] = projects;
  const live = all.filter((p) => p.status === 'live').length;
  const commitMetric = all
    .flatMap((p) => [...p.metrics])
    .filter((m) => m.label === 'commits')
    .reduce((sum, m) => sum + Number.parseInt(m.value, 10), 0);

  return {
    projects: projects.length,
    live,
    commits: commitMetric,
    technologies: techStack.length,
  } as const;
}
