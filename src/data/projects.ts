import type { Project } from '@/types/content';

/**
 * The nine projects, reconstructed from the source repositories themselves —
 * manifests, module graphs, git history, architecture docs and live HTTP
 * checks — not from README marketing copy.
 *
 * Accuracy rules applied while writing this file (ROADMAP §4, §P1):
 *
 *  • `status` and `statusNote` describe what is *verifiable today*. Where a
 *    product is not publicly listed, this says so rather than implying it is.
 *    Live URLs below returned 200 when checked; the two private repositories
 *    are simply not linked instead of being linked to a 404.
 *  • Metrics are counted, not estimated — commit counts from `git rev-list`,
 *    module counts from the build files, KLOC from the project's own README
 *    where it publishes a figure.
 *  • No technology appears in a `stack` unless it appears in that project's
 *    manifest or infrastructure code. Nothing is borrowed between projects.
 *  • Slugs are hand-written ASCII (R14). Two source directories contain
 *    non-ASCII characters — `FormAI-FitnessKoçu` (ç) and `MY-DİGİTAL-BOOK`
 *    (dotted İ) — and the dotted İ in particular breaks naive case-folding,
 *    so no route, filename or asset path is ever derived from a directory name.
 */
export const projects = [
  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'pawdoc',
    name: 'PawDoc',
    tagline: 'AI pet-health triage where the safety rail runs before the model does.',
    narrativeHook:
      'The emergency keyword list is written three times — in Dart, Python and TypeScript — and a test fails the build if the three ever disagree.',
    summary:
      'A pet owner describes a symptom, or photographs it, and PawDoc returns a triage decision: get help now, call today, or watch and re-check. It is a safety-critical product, so the architecture treats the language model as the least trustworthy component in the system and constrains it accordingly.',
    role: 'Founder · Sole engineer',
    year: '2026',
    status: 'released',
    statusNote:
      'Google Play production release build 1.0.0+8, approved 15 Aug 2026. Public store listing had not yet resolved when this page was built.',
    stack: [
      'flutter',
      'dart',
      'riverpod',
      'python',
      'fastapi',
      'supabase',
      'postgres',
      'deno',
      'claude',
      'gemini',
      'cloudflare',
      'sentry',
      'posthog',
    ],
    beats: {
      problem:
        'Owners cannot tell an emergency from a nuisance, and the internet answers both the same way. A false negative — telling someone their animal is fine when it is not — is the single worst thing this product can do.',
      architecture:
        'A Flutter client, a Python FastAPI analysis service, Supabase Postgres with row-level security on every user table, roughly thirteen Deno edge functions, and Cloudflare R2 for image and video objects. Analysis tiers from Gemini to Claude.',
      innovation:
        'A hardcoded emergency-keyword override executes before any model call and is mirrored client-side so it still works offline. The keyword lists live in three languages — safety.py, emergency_keywords.mjs, emergency_keywords.dart — and a parity test fails the build if they drift apart.',
      outcome:
        'Structured JSON output only, temperature 0.1, a confidence floor below which the answer becomes "not enough information", and an action ladder with no "do nothing" rung. The model never names a condition and never says "normal".',
    },
    highlights: [
      'Emergency override runs before the AI, not after it — and is mirrored on-device so it survives an offline cold start.',
      'The AnalysisResult contract is frozen across Dart, Python and TypeScript; all three change together or not at all.',
      'Row-level security on every user table with both USING and WITH CHECK, verified by a scripted RLS test against a real database.',
      'Disclaimers are injected server-side. The client only gates on the flag, so it cannot render a result without one.',
      'A safety-critical defect found during device QA — Emergency unreachable on an offline cold start — was fixed and regression-tested rather than noted.',
    ],
    metrics: [
      { value: '118', label: 'commits' },
      { value: '3', label: 'languages kept in parity' },
      { value: '0.1', label: 'model temperature' },
      { value: '13', label: 'edge functions' },
    ],
    links: [
      { label: 'Repository', href: 'https://github.com/emredogan-cloud/PawDoc', kind: 'repo' },
    ],
    visuals: [],
    chapter: { scene: 'triage-gate', accent: '#FF3B00', weight: 'flagship' },
    featured: true,
    order: 1,
  },

  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'cloud-waste-hunter',
    name: 'Cloud Waste Hunter',
    tagline: 'A serverless FinOps platform that prices AWS waste from your own billing data.',
    narrativeHook:
      'The AI explains the finding. It never writes the command — those come from a deterministic playbook, because a hallucinated `aws` command deletes something real.',
    summary:
      'Cloud Waste Hunter scans connected AWS accounts for idle and orphaned resources, then quantifies exactly what each one costs per month using the account’s own Cost & Usage Report rather than a generic price list.',
    role: 'Founder · Sole engineer',
    year: '2026',
    status: 'live',
    statusNote: 'Live and publicly reachable at cloudwastehunter.io. Source repository is private.',
    stack: [
      'python',
      'fastapi',
      'aws-lambda',
      'terraform',
      'dynamodb',
      'athena',
      'bedrock',
      'cognito',
      'react',
      'vite',
      'typescript',
      'tailwind',
    ],
    beats: {
      problem:
        'Cloud waste is invisible because it is boring: a stopped instance still bills for its volume, an unattached IP still bills hourly. The cost is real, the evidence is buried in a billing export nobody reads.',
      architecture:
        'A container-image Lambda runs FastAPI through Mangum behind API Gateway with a JWT authorizer. Scans fan out one asynchronous invocation per connected account, reaching customer accounts by STS AssumeRole with a generated ExternalId. All of it is provisioned by Terraform.',
      innovation:
        'Pricing degrades in three tiers: exact dollars from the account’s CUR 2.0 data lake via Athena, falling back to a DynamoDB-cached AWS Pricing API, falling back to static rates — so a number is always defensible and its provenance is always known.',
      outcome:
        'Over thirty resource collectors, eight security baseline checks rolled into a weighted A–F grade, and a Bedrock-backed advisor that explains impact while a deterministic playbook engine — never the model — produces the remediation commands.',
    },
    highlights: [
      'Cross-account access via STS AssumeRole with an auto-generated ExternalId and a one-click CloudFormation template — the confused-deputy problem solved the way AWS documents it.',
      'Conversational FinOps chat streams over a Lambda Function URL specifically to escape API Gateway’s 30-second ceiling.',
      'The LLM is explanation-only. Remediation commands come from a deterministic playbook, so the model can be wrong without being destructive.',
      'Three-tier cost estimation with graceful fallback, so a figure is never silently fabricated when the data lake is unavailable.',
      '`make deploy` provisions ECR, builds and pushes the image, applies Terraform in two phases, and prints the API URL.',
    ],
    metrics: [
      { value: '510', label: 'commits' },
      { value: '30+', label: 'resource collectors' },
      { value: '8', label: 'security checks' },
      { value: '3', label: 'pricing fallback tiers' },
    ],
    links: [{ label: 'cloudwastehunter.io', href: 'https://cloudwastehunter.io', kind: 'live' }],
    visuals: [],
    chapter: { scene: 'cost-lattice', accent: '#FF8A00', weight: 'flagship' },
    featured: true,
    order: 2,
  },

  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'vibing-coder-ai',
    name: 'VibingCoderAI',
    tagline: 'Turns a casual idea into the brief a senior engineer would have written.',
    narrativeHook:
      'Credits are reserved and refunded through DynamoDB optimistic concurrency, so a failed model call cannot silently eat someone’s balance.',
    summary:
      'Type "build me a Stripe-style pricing page" and VibingCoderAI returns a complete execution kit: a stack decision, a file tree, pinned setup commands and a phased build plan that a local coding agent can execute without inventing the missing half.',
    role: 'Founder · Sole engineer',
    year: '2026',
    status: 'live',
    statusNote: 'Live and publicly reachable at vibingcoderai.com. Source repository is private.',
    stack: [
      'typescript',
      'nextjs',
      'react',
      'tailwind',
      'aws-lambda',
      'dynamodb',
      'cognito',
      'terraform',
      'claude',
      'vercel',
    ],
    beats: {
      problem:
        'Coding agents fail on vague prompts, and the gap between "what someone wants" and "what an agent can execute" is a brief nobody wants to write.',
      architecture:
        'Deliberately split across two clouds: Vercel serves the Next.js frontend, AWS runs the logic. API Gateway with a Cognito JWT authorizer fronts Docker-based Node Lambdas; DynamoDB holds credits and history. No anonymous code path exists.',
      innovation:
        'A two-bucket credit economy — a daily allowance that resets at UTC midnight plus a never-expiring purchased bucket — with atomic reservation and refund through DynamoDB optimistic concurrency control. No double-spends, and no credits leaked when the upstream model call fails.',
      outcome:
        'Three generation modes each with their own strict system prompt, LemonSqueezy billing through an idempotent signature-verified webhook, and a deliberate cost ceiling: prompt caching, gateway throttling, budget alarms and scoped IAM.',
    },
    highlights: [
      'Two clouds on purpose — Vercel for the edge, AWS for the brain — with a single public HTTPS contract between them and no shared code.',
      'Credit reservation and refund are atomic under optimistic concurrency, which is the difference between a billing system and a spreadsheet.',
      'Row-level authorization derived from the Cognito `sub` claim rather than a client-supplied user id.',
      'Cost ceiling engineered rather than hoped for: prompt caching, API Gateway throttling, AWS Budgets alerts and a forecasted-spend pager.',
      'Infrastructure is Terraform-managed end to end — the stack is re-creatable from the repository.',
    ],
    metrics: [
      { value: '89', label: 'commits' },
      { value: '2', label: 'clouds, by design' },
      { value: '3', label: 'generation modes' },
      { value: '~16%', label: 'saved by prompt caching' },
    ],
    links: [{ label: 'vibingcoderai.com', href: 'https://vibingcoderai.com', kind: 'live' }],
    visuals: [],
    chapter: { scene: 'prompt-forge', accent: '#00D4FF', weight: 'flagship' },
    featured: true,
    order: 3,
  },

  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'formai-fitness-kocu',
    name: 'FormAI',
    tagline: 'A camera-driven fitness coach that counts and corrects reps on-device.',
    narrativeHook:
      'Packaged food never reaches the vision model — a barcode is an exact identification against the manufacturer’s own nutrition panel, and it is free.',
    summary:
      'A single Flutter codebase pairing a thirty-day training programme with on-device pose analysis for live rep counting and form correction, plus nutrition tracking, subscriptions and native session widgets.',
    role: 'Founder · Sole engineer',
    year: '2026',
    status: 'release-candidate',
    statusNote:
      'Build 1.0.0+40 on the Google Play closed testing track. Not yet publicly listed; iOS is written but has never been built.',
    stack: [
      'flutter',
      'dart',
      'riverpod',
      'supabase',
      'postgres',
      'mlkit',
      'terraform',
      'revenuecat',
      'sentry',
      'posthog',
    ],
    beats: {
      problem:
        'Form is what makes training safe, and it is exactly what you cannot check alone. Sending video to a server to find out is slow, expensive and a privacy problem.',
      architecture:
        'Everything vision-related runs on the device through Google ML Kit pose detection. Supabase Postgres holds the exercise catalogue behind row-level security; a Deno edge function and a Terraform-managed AWS edge serve the legal surface.',
      innovation:
        'Two detectors share one camera stack rather than two. Barcode scanning was chosen from the same vendor as the pose detector so it adds a detector to the existing pipeline instead of bringing a second camera implementation that would fight the first.',
      outcome:
        'Roughly 61,000 lines of Dart across 177 source files, eight pose analyzers and a 138-exercise catalogue, with a four-layer release-build error guard and observability behind a KVKK/GDPR consent gate.',
    },
    highlights: [
      'Pose analysis is entirely on-device — no video leaves the phone for the coaching path.',
      'The barcode route exists so packaged food is identified exactly rather than estimated by a vision model.',
      'Every user table is RLS-gated end to end; analytics sit behind an explicit consent gate.',
      'A dependency was removed only after measuring that it had already been tree-shaken to 848 bytes — the reasoning is written down in the manifest.',
      'The privacy policy was corrected when the calorie scanner started uploading photos, in a commit that says exactly that.',
    ],
    metrics: [
      { value: '604', label: 'commits' },
      { value: '~61k', label: 'lines of Dart' },
      { value: '8', label: 'pose analyzers' },
      { value: '138', label: 'exercise catalogue' },
    ],
    links: [
      {
        label: 'Repository',
        href: 'https://github.com/emredogan-cloud/FormAI-Fitness-Kocu',
        kind: 'repo',
      },
    ],
    visuals: [],
    chapter: { scene: 'pose-skeleton', accent: '#B4FF00', weight: 'feature' },
    featured: true,
    order: 4,
  },

  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'ehliyet-akademi',
    name: 'Ehliyet Akademi',
    tagline: 'A driving-licence learning platform built on a spaced-repetition engine.',
    narrativeHook:
      'The scheduling engine is its own package with its own tests, because the thing that decides when you see a question again is the actual product.',
    summary:
      'An end-to-end preparation platform for Turkish class-B driving licence candidates, covering both the theoretical e-exam and the practical test, built as a Turborepo monorepo with a web app, a Flutter app and four shared packages.',
    role: 'Founder · Sole engineer',
    year: '2026',
    status: 'live',
    statusNote:
      'Web platform live at ehliyetegitim.com. Mobile build 1.0.0+6 produced; public store listing pending.',
    stack: [
      'typescript',
      'nextjs',
      'react',
      'drizzle',
      'postgres',
      'pglite',
      'flutter',
      'turborepo',
      'playwright',
      'vitest',
    ],
    beats: {
      problem:
        'Licence preparation is sold as question dumps. Volume is not the constraint — retention is. Answering two thousand questions once teaches less than answering the right two hundred on the right days.',
      architecture:
        'A Turborepo monorepo: a Next.js App Router web app, a Flutter mobile app, and shared packages for the content schema, the question bank, the database layer and the scheduling engine. Drizzle ORM over Postgres, with PGlite for embedded local execution.',
      innovation:
        'The spaced-repetition engine is an independent package that depends only on the content schema — no database, no framework, no network. That makes the part of the product that actually determines learning outcomes unit-testable in isolation.',
      outcome:
        'Quality gates that mirror CI exactly (`pnpm gates`), architecture decision records in-repo, and a binding content rule: an original question bank, with "official rule" reserved for verified legislation.',
    },
    highlights: [
      'The scheduling engine is framework-free and database-free, so its behaviour is provable rather than observable.',
      'PGlite alongside Postgres means the same schema runs embedded and hosted, which makes local development and tests real rather than mocked.',
      'Documentation discipline is enforced by structure: ADRs in-repo, a roadmap treated as the single source of truth, phase gates that must be green before work continues.',
      'Content legality is a first-class constraint — original questions only, and regulatory claims restricted to verified legislation.',
      'Commit history is written in Turkish for a Turkish-market product, and in English everywhere else.',
    ],
    metrics: [
      { value: '261', label: 'commits' },
      { value: '4', label: 'shared packages' },
      { value: '2', label: 'client surfaces' },
      { value: '28d', label: 'from first commit to live' },
    ],
    links: [
      { label: 'ehliyetegitim.com', href: 'https://www.ehliyetegitim.com', kind: 'live' },
      {
        label: 'Repository',
        href: 'https://github.com/emredogan-cloud/ehliyet-akademi',
        kind: 'repo',
      },
    ],
    visuals: [],
    chapter: { scene: 'memory-curve', accent: '#7C5CFF', weight: 'feature' },
    featured: true,
    order: 5,
  },

  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'coachscore',
    name: 'CoachScore',
    tagline: 'A deterministic scoring engine that an LLM is only allowed to narrate.',
    narrativeHook:
      'Seven sub-scores are computed in code first. The model receives the finished numbers and writes the explanation — it never decides the grade.',
    summary:
      'CoachScore turns the most-repeated free question in a game community — "rate my account, what should I upgrade next?" — into a paid, personalised report with a graded account and a prioritised, goal-aware upgrade roadmap.',
    role: 'Founder · Sole engineer',
    year: '2026',
    status: 'release-candidate',
    statusNote:
      'Scoring engine and AI pipeline implemented and green against the live API. Later phases are built but not activated pending external service provisioning. The domain was not resolving when this page was built.',
    stack: ['typescript', 'nextjs', 'react', 'drizzle', 'postgres', 'claude', 'zod', 'playwright'],
    beats: {
      problem:
        'Free advice in game communities is confident, contradictory and unaccountable. The question is asked constantly and answered badly.',
      architecture:
        'A Next.js application over Drizzle and Postgres. A deterministic engine grades an account across seven dimensions; Claude drafts the diagnosis from the exact computed numbers; a human coach verifies before delivery. Reports render to PDF via pdf-lib.',
      innovation:
        'The model is never the source of a number. It receives computed scores and a gap list, and its output is validated against a zod schema converted to a JSON schema for structured tool use — so a malformed or invented response is rejected rather than shipped.',
      outcome:
        'Three separate CI workflows — validation, security and quality — a phase ledger recording what is implemented versus activated, and an explicit unofficial-fan-content disclaimer in the README.',
    },
    highlights: [
      'Deterministic scoring first, narration second — the same pattern that makes the other AI products in this portfolio safe.',
      'Schema-validated model output with an anti-hallucination pass, not prompt-level hoping.',
      'A phase ledger distinguishes "implemented" from "activated", which is a rarer and more honest distinction than most status pages make.',
      'Trademark and fan-content policy addressed in the repository rather than after a takedown.',
    ],
    metrics: [
      { value: '7', label: 'scoring dimensions' },
      { value: '3', label: 'CI workflows' },
      { value: '0', label: 'numbers written by the model' },
    ],
    links: [
      { label: 'Repository', href: 'https://github.com/emredogan-cloud/coachscore', kind: 'repo' },
    ],
    visuals: [],
    chapter: { scene: 'score-lattice', accent: '#FFB800', weight: 'support' },
    featured: false,
    order: 6,
  },

  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'android-agent',
    name: 'NOVA',
    tagline: 'An on-device agent architecture, and an honest account of why it was not enough.',
    narrativeHook:
      'Its own architecture review concluded the model is not the product — the harness is — and that the agent’s core guarantee was prompt-hoped rather than enforced.',
    summary:
      'A Kotlin multi-module Android agent that plans, acts on the device and verifies the result — together with a research corpus that argues, at length and against itself, about what such a system would have to become to be trustworthy.',
    role: 'Architect · Engineer',
    year: '2026',
    status: 'research',
    statusNote:
      'Working multi-module codebase plus a ten-document architecture review. Deliberately not shipped — the review concluded the enforcement model was not sound enough to ship.',
    stack: ['kotlin', 'android', 'gradle', 'coroutines'],
    beats: {
      problem:
        'A phone assistant that can actually operate the phone has to be trusted with outward actions — sending, deleting, paying. Trust has to be structural, because one confident hallucination on an outward action is unrecoverable.',
      architecture:
        'Gradle multi-module with deliberately platform-free boundaries: core, planner, memory and the tool API contain no Android dependencies and are unit-tested in isolation. Voice, LLM providers and Android integration are separate modules behind interfaces.',
      innovation:
        'Verify-don’t-assume actuation — real machine verifiers read back the device state after an action rather than trusting the model’s report — plus a deny-first confirmation parser and a no-retry rule on outward actions.',
      outcome:
        'The architecture review is the deliverable. It identifies that success was accepted on the model’s word, that memory was a 500-row log with no consolidation, and that accessibility-as-spine was a strategic dead end — then argues for a channel hierarchy instead.',
    },
    highlights: [
      'Platform-free module boundaries — the portable part of the system genuinely does not import Android.',
      'Verifiers read device state back after acting, instead of accepting the model’s claim of success.',
      'Deny-first confirmation parsing and a no-retry rule on outward actions.',
      'The review is written against the author’s own work: "assume the current architecture is wrong until proven correct".',
      'Instrumentation-first debugging — root causes are found rather than guessed.',
    ],
    metrics: [
      { value: '13', label: 'Gradle modules' },
      { value: '10', label: 'architecture documents' },
      { value: '0', label: 'outward actions taken on trust' },
    ],
    links: [],
    visuals: [],
    chapter: { scene: 'agent-loop', accent: '#00FFA3', weight: 'support' },
    featured: false,
    order: 7,
  },

  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'tayfa',
    name: 'Tayfa',
    tagline: 'Friends through doing, not swiping — with attendance you cannot fake.',
    narrativeHook:
      'The north-star metric is a completed meetup: two verified people, in the same place, both confirming it happened.',
    summary:
      'A verified, location-based social app that turns shared hobbies into small real-life hangouts for people new to a city. Explicitly not a dating app, and structured so that the metric it optimises for is one that cannot be gamed by engagement.',
    role: 'Founder · Sole engineer',
    year: '2026',
    status: 'in-development',
    statusNote:
      'Eleven build phases completed over an intense four-day sprint, with device validation. Not released.',
    stack: ['typescript', 'react-native', 'expo', 'turborepo', 'postgres', 'zustand'],
    beats: {
      problem:
        'Being new to a city is a coordination problem, not a matching problem. Existing apps optimise for time in feed, which is the opposite of getting people into a room.',
      architecture:
        'A Turborepo monorepo with an Expo React Native app as the primary surface, a web app, and shared packages holding the domain contract — schemas, analytics taxonomy and business logic — so the two clients cannot drift.',
      innovation:
        'The north-star metric is Weekly Completed Meetups, defined as two or more verified users confirmed present by geofence and mutual confirmation. Defining success as physical attendance rules out the engagement metrics that would otherwise be optimised instead.',
      outcome:
        'GDPR and KVKK compliance with EU data residency designed in from the first phase rather than retrofitted, and a shared domain package that makes the analytics taxonomy a compile-time artefact.',
    },
    highlights: [
      'The domain contract — schemas, analytics taxonomy, business logic — was the second commit in the repository, before any UI existed.',
      'Success is defined as real-world attendance, verified two ways, which is a deliberately hard metric to move.',
      'Data residency and privacy regime chosen at phase zero, not after launch.',
      'Fifty-three commits across eleven phases in four days, ending in device validation rather than a demo.',
    ],
    metrics: [
      { value: '53', label: 'commits' },
      { value: '11', label: 'phases' },
      { value: '4', label: 'days' },
      { value: '2', label: 'attendance proofs required' },
    ],
    links: [
      { label: 'Repository', href: 'https://github.com/emredogan-cloud/tayfa', kind: 'repo' },
    ],
    visuals: [],
    chapter: { scene: 'proximity-graph', accent: '#FF2E88', weight: 'support' },
    featured: false,
    order: 8,
  },

  // ───────────────────────────────────────────────────────────────────────────
  {
    slug: 'my-digital-book',
    name: 'Living Library',
    tagline: 'Six original books and the zero-dependency reading engine they run on.',
    narrativeHook:
      'The reading engine is inherited between books: the typography and page mechanics stay fixed, and only the identity changes.',
    summary:
      'A collection of original Turkish literary works — codices, a fable collection and several narrative volumes — delivered through a hand-built, dependency-free reading engine that treats page-turn, typesetting and reading performance as the product.',
    role: 'Author · Engineer',
    year: '2026',
    status: 'release-candidate',
    statusNote:
      'Content and engine complete across six volumes; packaged Android build produced. Not published to a store.',
    stack: ['typescript', 'python', 'html', 'css'],
    beats: {
      problem:
        'Reading apps optimise for library management. The actual experience — how a page turns, how a paragraph is set, whether the text is worth setting — is where the attention should go.',
      architecture:
        'Each volume is a self-contained build with its own Python build pipeline producing the packaged reading experience. The engine is carried forward between books rather than rewritten.',
      innovation:
        'Form discipline as an inheritance rule: when a new volume adopts the engine, the page mechanics, typesetting and performance characteristics are preserved deliberately, and only colour, atmosphere, cover and metadata change.',
      outcome:
        'Six volumes of original writing with a consistent reading experience, and a stated editorial position — a fable "leaves an observation rather than imposing a lesson".',
    },
    highlights: [
      'The books are original work, not a reader for someone else’s catalogue.',
      'A zero-dependency reading engine — the page-turn and typesetting are the engineering, not a wrapper around a library.',
      'The engine is explicitly inherited between volumes so the reading experience cannot regress from book to book.',
      'Editorial structure is deliberate: thematic clusters that order the work without imposing continuity.',
    ],
    metrics: [
      { value: '6', label: 'volumes' },
      { value: '0', label: 'runtime dependencies' },
      { value: '15', label: 'fables in the first collection' },
    ],
    links: [],
    visuals: [],
    chapter: { scene: 'codex-pages', accent: '#E8C547', weight: 'support' },
    featured: false,
    order: 9,
  },
] as const satisfies readonly Project[];

export type ProjectSlug = (typeof projects)[number]['slug'];
