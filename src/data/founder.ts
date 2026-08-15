import type {
  Capability,
  Credential,
  FounderProfile,
  Principle,
  SkillGroup,
  SocialLink,
  TimelineEntry,
} from '@/types/content';

/**
 * Founder content (ROADMAP §P0).
 *
 * Every claim here traces to something on disk: git history across six
 * repositories, project manifests, architecture documents, and the subject's
 * own prior written work. Where evidence was thin, the copy says less rather
 * than more — the failure mode being avoided is the generic portfolio voice,
 * and the second failure mode is inventing a credential to fill a section.
 *
 * Specifically NOT claimed anywhere in this file, because no evidence exists:
 * employment history, degrees, awards, competition results, publications, or
 * any third-party certification. See `credentials` below for how that is
 * handled honestly rather than by omission.
 */

export const founder = {
  name: 'Emre Doğan',
  role: 'Cloud & AI Systems Engineer',
  location: 'Adana, Türkiye',
  timezone: 'GMT+3',
  availability: 'Available for cloud, SaaS and mobile work',
  intro:
    'I build production systems where a language model is the least trustworthy component — and the architecture is what makes the result safe to ship.',
  bio: [
    'Nineteen. Self-taught, two years in, no computer science degree. The early work happened around 01:30 bakery shifts and high-school exams — that is part of the record, but it is not the interesting part.',
    'The interesting part is what the code does. Nine projects, six of them under version control, roughly sixteen hundred commits between February and August 2026. Three are live on their own domains. One shipped to a production mobile release track.',
    'The through-line is narrow and deliberate: probabilistic systems constrained by deterministic ones. A hardcoded emergency check that runs before the model. A scoring engine the model is only allowed to narrate. A remediation playbook that writes the destructive command so the model never can.',
    'Every production resource is provisioned in Terraform. If it cannot be re-created from a repository, I do not consider it deployed.',
  ],
  email: 'emre30283@gmail.com',
} as const satisfies FounderProfile;

/**
 * Operating principles. These are the subject's own words, carried forward
 * from his prior written work rather than composed for this site — which is
 * why they read as positions rather than adjectives.
 */
export const principles = [
  {
    index: '01',
    title: 'Production-first',
    body: 'Every system is designed for real users from day one. No prototypes wearing the costume of products.',
  },
  {
    index: '02',
    title: 'Infrastructure as code',
    body: 'Reproducible, version-controlled, re-creatable from a git clone — or it does not count as deployed.',
  },
  {
    index: '03',
    title: 'Cost-aware engineering',
    body: 'Every architectural decision considers dollars per request. At scale those choices compound faster than feature velocity.',
  },
  {
    index: '04',
    title: 'AI as leverage',
    body: 'Augment with AI; never replace engineering rigour. Models hallucinate. Types and tests do not.',
  },
] as const satisfies readonly Principle[];

export const capabilities = [
  {
    title: 'Cloud Architecture',
    body: 'Production AWS provisioned through Terraform. Cross-account access via STS AssumeRole with generated ExternalIds, JWT-protected APIs, container-image Lambdas, asynchronous fan-out, and cost analytics driven by the Cost & Usage Report rather than a price list.',
    tech: ['aws-lambda', 'terraform', 'dynamodb', 'cognito', 'athena'],
  },
  {
    title: 'AI Systems',
    body: 'LLM orchestration where the model is bounded by design: structured output validated against a schema, confidence floors that resolve to "insufficient information", deterministic overrides that run before inference, and remediation produced by playbooks rather than generation.',
    tech: ['claude', 'bedrock', 'gemini', 'zod'],
  },
  {
    title: 'Production SaaS',
    body: 'End-to-end products — authentication, metered billing with atomic credit accounting, scanning engines, and observability. Row-level authorization derived from the token, never from the client.',
    tech: ['nextjs', 'fastapi', 'postgres', 'sentry', 'posthog'],
  },
  {
    title: 'Mobile Engineering',
    body: 'Flutter applications shipped to production release tracks: on-device machine vision, row-level-secured backends, subscription entitlement loops mirrored server-side, and offline paths that still work when the network does not.',
    tech: ['flutter', 'dart', 'riverpod', 'supabase', 'mlkit'],
  },
] as const satisfies readonly Capability[];

/**
 * Timeline. Dates come from `git log --reverse` on each repository, so the
 * periods below are observed rather than remembered.
 */
export const timeline = [
  {
    id: 'cloud-waste-hunter',
    start: '2026-02',
    end: '2026-06',
    period: 'Feb — Jun 2026',
    title: 'Cloud Waste Hunter',
    context: 'First production SaaS · 510 commits',
    body: 'Started as "start FinOps Tool" and ended four months later as a live multi-tenant platform with cross-account scanning, a three-tier pricing fallback and a Bedrock advisor that is explicitly not allowed to write destructive commands. The final commits are a security hardening phase, closed deliberately rather than abandoned.',
    evidence: ['510 commits', 'Live at cloudwastehunter.io'],
  },
  {
    id: 'vibing-coder-ai',
    start: '2026-04',
    end: '2026-05',
    period: 'Apr — May 2026',
    title: 'VibingCoderAI',
    context: 'Two-cloud SaaS · 89 commits',
    body: 'A deliberately split architecture — Vercel for the edge, AWS for the brain — with a metered credit economy built on DynamoDB optimistic concurrency so that a failed model call refunds cleanly instead of quietly costing a user.',
    evidence: ['89 commits', 'Live at vibingcoderai.com'],
  },
  {
    id: 'formai',
    start: '2026-04',
    end: '2026-08',
    period: 'Apr — Aug 2026',
    title: 'FormAI',
    context: 'On-device vision · 604 commits',
    body: 'The largest single codebase in the portfolio: roughly 61,000 lines of Dart, eight pose analyzers, all inference on-device. Reached a closed testing track. Its most telling commit corrects the privacy policy the moment a feature started uploading photos.',
    evidence: ['604 commits', 'Build 1.0.0+40'],
  },
  {
    id: 'pawdoc',
    start: '2026-05',
    end: null,
    period: 'May 2026 — present',
    title: 'PawDoc',
    context: 'Safety-critical AI · production release',
    body: 'A pet-health triage product where a false negative is the primary business risk, so the emergency path is hardcoded, mirrored on-device for offline use, and kept in parity across three languages by a test. Reached an approved production release build in August.',
    evidence: ['118 commits', 'Release 1.0.0+8'],
  },
  {
    id: 'tayfa',
    start: '2026-06',
    end: '2026-07',
    period: 'Jun — Jul 2026',
    title: 'Tayfa',
    context: 'Eleven phases in four days',
    body: 'A location-based social product built as a monorepo whose second commit was the domain contract — schemas, analytics taxonomy and business logic — before any interface existed. Ended in device validation.',
    evidence: ['53 commits', '11 phases'],
  },
  {
    id: 'ehliyet-akademi',
    start: '2026-07',
    end: '2026-08',
    period: 'Jul — Aug 2026',
    title: 'Ehliyet Akademi',
    context: 'Monorepo platform · live in 28 days',
    body: 'A Turborepo platform with a framework-free spaced-repetition engine as its own tested package, taken from first commit to a live domain in under a month, with architecture decision records kept in-repo throughout.',
    evidence: ['261 commits', 'Live at ehliyetegitim.com'],
  },
] as const satisfies readonly TimelineEntry[];

export const skillGroups = [
  {
    category: 'Cloud & Infrastructure',
    caption: 'Provisioned in code, or it does not count as deployed.',
    skills: [
      { label: 'AWS Lambda', note: 'Container-image, Python & Node' },
      { label: 'Terraform', note: 'Every production resource' },
      { label: 'API Gateway', note: 'REST & HTTP, JWT authorizers' },
      { label: 'DynamoDB', note: 'Optimistic concurrency control' },
      { label: 'Cognito', note: 'Federated IdP, token-derived authz' },
      { label: 'Athena / CUR', note: 'Cost & Usage Report data lake' },
      { label: 'Cloudflare R2', note: 'S3-compatible object storage' },
      { label: 'Vercel', note: 'Edge delivery' },
    ],
  },
  {
    category: 'AI Systems',
    caption: 'The model is the least trustworthy component. Build accordingly.',
    skills: [
      { label: 'Claude', note: 'Tool use, structured output' },
      { label: 'AWS Bedrock', note: 'Streaming over Function URLs' },
      { label: 'Gemini', note: 'Tiered analysis path' },
      { label: 'Schema validation', note: 'zod, Pydantic, JSON Schema' },
      { label: 'Prompt caching', note: 'Measured cost reduction' },
      { label: 'On-device ML', note: 'ML Kit pose detection' },
    ],
  },
  {
    category: 'Application',
    caption: 'Typed end to end, tested where it matters.',
    skills: [
      { label: 'TypeScript', note: 'Strict, no escape hatches' },
      { label: 'Next.js', note: 'App Router, RSC' },
      { label: 'React', note: '19, server-first' },
      { label: 'Flutter / Dart', note: 'Two production apps' },
      { label: 'Python', note: 'FastAPI services' },
      { label: 'Kotlin', note: 'Multi-module Android' },
      { label: 'Postgres', note: 'RLS with USING and WITH CHECK' },
      { label: 'Drizzle', note: 'Typed schema & migrations' },
    ],
  },
  {
    category: 'Practice',
    caption: 'The parts that are invisible until they are missing.',
    skills: [
      { label: 'Conventional commits', note: '~1,600 across six repos' },
      { label: 'CI quality gates', note: 'Green before progress' },
      { label: 'ADRs', note: 'Decisions written down' },
      { label: 'Playwright / Vitest', note: 'E2E and unit' },
      { label: 'Observability', note: 'Sentry, PostHog' },
      { label: 'Threat modelling', note: 'SSRF, confused deputy, RLS' },
    ],
  },
] as const satisfies readonly SkillGroup[];

/**
 * Credentials — ROADMAP §1.3 makes this section mandatory, and §P0 forbids
 * inventing one to fill it.
 *
 * The research finding was unambiguous: this subject holds no third-party
 * certifications. Two AWS exams are planned, and his own prior site already
 * framed them correctly — as targets, explicitly "without claiming the cert is
 * already in hand".
 *
 * So the section models three kinds and never blurs them. The `shipped` entries
 * are not a consolation prize: a live domain, a production release build and a
 * public repository are all things a stranger can verify in a way that a PDF
 * certificate is not.
 */
export const credentials = [
  {
    id: 'aws-saa',
    kind: 'target',
    title: 'AWS Certified Solutions Architect',
    issuer: 'Amazon Web Services',
    date: 'Target · Q3 2026',
    detail:
      'Associate. Planned to formalise architecture already running in production across three AWS accounts.',
    verifyUrl: 'https://aws.amazon.com/certification/certified-solutions-architect-associate/',
    credentialId: null,
  },
  {
    id: 'aws-devops-pro',
    kind: 'target',
    title: 'AWS Certified DevOps Engineer',
    issuer: 'Amazon Web Services',
    date: 'Target · Q1 2027',
    detail:
      'Professional. Follows the Associate exam; covers the Terraform, CI and release practice already in use.',
    verifyUrl: 'https://aws.amazon.com/certification/certified-devops-engineer-professional/',
    credentialId: null,
  },
  {
    id: 'shipped-cwh',
    kind: 'shipped',
    title: 'Cloud Waste Hunter — live platform',
    issuer: 'Self-issued · independently verifiable',
    date: 'Jun 2026',
    detail:
      'Multi-tenant FinOps SaaS serving over the public internet on its own domain, with cross-account AWS scanning.',
    verifyUrl: 'https://cloudwastehunter.io',
    credentialId: null,
  },
  {
    id: 'shipped-vca',
    kind: 'shipped',
    title: 'VibingCoderAI — live platform',
    issuer: 'Self-issued · independently verifiable',
    date: 'May 2026',
    detail: 'Metered AI SaaS with authentication, billing and a two-cloud architecture.',
    verifyUrl: 'https://vibingcoderai.com',
    credentialId: null,
  },
  {
    id: 'shipped-ea',
    kind: 'shipped',
    title: 'Ehliyet Akademi — live platform',
    issuer: 'Self-issued · independently verifiable',
    date: 'Aug 2026',
    detail:
      'Learning platform taken from first commit to a live production domain in twenty-eight days.',
    verifyUrl: 'https://www.ehliyetegitim.com',
    credentialId: null,
  },
  {
    id: 'shipped-pawdoc',
    kind: 'shipped',
    title: 'PawDoc — production release build',
    issuer: 'Self-issued · source publicly auditable',
    date: 'Aug 2026',
    detail:
      'Safety-critical mobile product at approved production release 1.0.0+8, with the full source open for inspection.',
    verifyUrl: 'https://github.com/emredogan-cloud/PawDoc',
    credentialId: '1.0.0+8',
  },
] as const satisfies readonly Credential[];

export const socials = [
  {
    label: 'GitHub',
    href: 'https://github.com/emredogan-cloud',
    handle: 'emredogan-cloud',
  },
  {
    label: 'Email',
    href: 'mailto:emre30283@gmail.com',
    handle: 'emre30283@gmail.com',
  },
] as const satisfies readonly SocialLink[];
