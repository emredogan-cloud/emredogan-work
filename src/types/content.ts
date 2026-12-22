/**
 * Domain types for every piece of content on the site.
 *
 * ROADMAP §P6. Two rules make this file load-bearing rather than decorative:
 *
 *  1. Everything is `readonly`. Content is authored once and rendered; nothing
 *     mutates it at runtime, and the compiler should say so.
 *  2. `TechId` is derived from the tech-stack table, not declared. A project
 *     that references a technology which does not exist becomes a compile
 *     error instead of a blank icon nobody notices until production.
 *
 * Data modules use `as const satisfies readonly T[]` — `satisfies` rather than
 * a type annotation, so literal types survive for downstream inference while
 * still being checked against the contract.
 */

// ── Technology taxonomy ──────────────────────────────────────────────────────

export type TechCategory =
  'language' | 'framework' | 'cloud' | 'data' | 'ai' | 'mobile' | 'devops' | 'tooling';

export interface TechStackItem {
  readonly id: string;
  readonly label: string;
  readonly category: TechCategory;
  /** Brand-ish hue used for the chapter's WebGL palette. Never used alone to
   *  convey meaning (WCAG 1.4.1) — always paired with the text label. */
  readonly hue: string;
}

// ── Projects ─────────────────────────────────────────────────────────────────

/** How a visual asset was produced. The portfolio must never present a
 *  reconstruction as a live product capture (ROADMAP §4). */
export type CaptureTier = 'real' | 'recreated' | 'diagram';

export interface ProjectVisual {
  readonly src: string;
  readonly alt: string;
  readonly capture: CaptureTier;
  readonly width: number;
  readonly height: number;
}

/** Honest, evidence-backed maturity. Ordered by how much a stranger could
 *  verify for themselves. */
export type ProjectStatus =
  | 'live' // publicly reachable right now at a real URL
  | 'released' // shipped to a store / production track
  | 'release-candidate' // feature-complete, gated on external steps
  | 'in-development'
  | 'research'; // architecture + analysis, deliberately not shipped

export interface ProjectLink {
  readonly label: string;
  readonly href: string;
  readonly kind: 'live' | 'repo' | 'store' | 'docs';
}

/** The four narrative beats every showcase chapter runs through (§P12.1). */
export interface NarrativeBeats {
  readonly problem: string;
  readonly architecture: string;
  readonly innovation: string;
  readonly outcome: string;
}

/** Per-chapter WebGL configuration. Each project gets a scene derived from
 *  what it actually is, not a shared backdrop with the title swapped. */
export interface ChapterConfig {
  /** Which scene implementation renders this chapter. */
  readonly scene:
    | 'triage-gate' // deterministic gate in front of a probabilistic field (no chapter uses it now)
    | 'cost-lattice' // Cloud Waste Hunter — resource grid, waste burning off
    | 'prompt-forge' // VibingCoderAI — unstructured input crystallising into structure
    | 'pose-skeleton' // FormAI — pose landmark rig
    | 'memory-curve' // Ehliyet Akademi — spaced-repetition forgetting curve
    | 'score-lattice' // CoachScore — deterministic scoring dimensions
    | 'agent-loop' // NOVA — plan → act → verify loop
    | 'proximity-graph' // Tayfa — location clustering
    | 'codex-pages'; // Living Library — page/typography volume
  /** Accent hue for this chapter's lighting and post-processing tint. */
  readonly accent: string;
  /** Scene intensity — drives particle counts and camera travel. Flagships
   *  earn the full treatment; supporting projects stay lighter so the
   *  showcase has rhythm rather than eight peaks (§P13). */
  readonly weight: 'flagship' | 'feature' | 'support';
}

export interface Project {
  readonly slug: string;
  readonly name: string;
  /** One line. What it is, for someone who has never heard of it. */
  readonly tagline: string;
  /** The single most interesting true thing about this project (§P1). */
  readonly narrativeHook: string;
  readonly summary: string;
  readonly role: string;
  readonly year: string;
  readonly status: ProjectStatus;
  /** Plain-language status note. Never inflates: if it is not in a store,
   *  this says so. */
  readonly statusNote: string;
  readonly stack: readonly string[];
  readonly beats: NarrativeBeats;
  readonly highlights: readonly string[];
  readonly metrics: readonly { readonly value: string; readonly label: string }[];
  readonly links: readonly ProjectLink[];
  readonly visuals: readonly ProjectVisual[];
  readonly chapter: ChapterConfig;
  readonly featured: boolean;
  /** Showcase order. Lower renders earlier. */
  readonly order: number;
}

// ── Founder ──────────────────────────────────────────────────────────────────

export interface FounderProfile {
  readonly name: string;
  readonly role: string;
  readonly location: string;
  readonly timezone: string;
  readonly availability: string;
  readonly intro: string;
  readonly bio: readonly string[];
  readonly email: string;
}

export interface Principle {
  readonly index: string;
  readonly title: string;
  readonly body: string;
}

export interface Capability {
  readonly title: string;
  readonly body: string;
  readonly tech: readonly string[];
}

export interface TimelineEntry {
  readonly id: string;
  /** Machine-readable for <time datetime>. */
  readonly start: string;
  readonly end: string | null;
  readonly period: string;
  readonly title: string;
  readonly context: string;
  readonly body: string;
  readonly evidence: readonly string[];
}

export interface SkillGroup {
  readonly category: string;
  readonly caption: string;
  readonly skills: readonly { readonly label: string; readonly note: string }[];
}

// ── Credentials ──────────────────────────────────────────────────────────────

/**
 * Deliberately models two different things, because conflating them is how
 * portfolios end up lying.
 *
 *  - `earned`   — something a third party issued and a stranger can verify.
 *  - `target`   — an exam that is planned. Rendered as an objective, never
 *                 styled to look like a held credential.
 *  - `shipped`  — a verifiable engineering artefact: a live domain, a store
 *                 release, a public repository. These are the credentials
 *                 this subject actually has, and they are checkable.
 */
export type CredentialKind = 'earned' | 'target' | 'shipped';

export interface Credential {
  readonly id: string;
  readonly kind: CredentialKind;
  readonly title: string;
  readonly issuer: string;
  /** Held date, or target window for `kind: 'target'`. */
  readonly date: string;
  readonly detail: string;
  /** Verification URL where one exists. `null` is honest and common. */
  readonly verifyUrl: string | null;
  readonly credentialId: string | null;
}

// ── Site chrome ──────────────────────────────────────────────────────────────

export interface SocialLink {
  readonly label: string;
  readonly href: string;
  readonly handle: string;
}

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly index: string;
}
