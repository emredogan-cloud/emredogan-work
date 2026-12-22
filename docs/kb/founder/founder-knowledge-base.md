# Founder Knowledge Base

**Method:** read-only investigation of the local filesystem within the ROADMAP §4
allowlist — the nine project directories, `~/Documents`, `~/Desktop`, top-level
`~/Downloads`, and the git history of the six repositories that have it.
**Date:** 2026-08-15

> **Scope note.** Every claim below is tagged with the evidence that produced
> it. Where evidence was absent the entry says "no evidence found" rather than
> being filled in — silence is a finding.

## Excluded from this investigation (§4 hard exclusions)

These were observed to exist and were **not opened**. None of their contents
appear anywhere in this repository:

- `~/Downloads/github-recovery-codes.txt`, `~/Documents/github-token` — credentials
- `~/Documents/backup/emre_accessKeys.csv`, `GOOGLE_CLIENT.json`, `PRİVATE_ENV_V2.txt` — credentials
- `Pet Triage/client_secret_*.json`, `Pet Triage/doppler.env`, `Pet Triage/pet-triage-prod-*.json` — service credentials
- `~/Downloads/HesapEkstresi.pdf`, `TelefonFaturası.pdf` — financial records
- `~/Downloads/yerlesim-yeri-ve-diger-adres.pdf`, `~/Documents/backup/YerleşimYeriBelgesi.pdf` — home address
- `~/Downloads/ogrenci_belgesi_*.pdf` — student document; filename contains an identifier

## Identity

| Field                | Value                                                                                                          | Evidence                                                                                                |
| -------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Name                 | Emre Doğan                                                                                                     | git `user.name`/commit authorship across six repos; prior portfolio `app/about/page.tsx` metadata       |
| Age                  | 19                                                                                                             | prior portfolio hero eyebrow: "19. Self-taught. Monk Mode."                                             |
| Location             | Adana, Türkiye · GMT+3                                                                                         | prior portfolio `CURRENTLY` block: "Operating from — Adana, Türkiye · GMT+3"                            |
| Formal CS education  | **None claimed.** The prior site states the absence of a CS degree explicitly.                                 | prior portfolio About page comment: "the bakery and the absence of a CS degree stay part of the record" |
| Self-taught duration | ~2 years as of mid-2026                                                                                        | prior portfolio: "Two years self-taught. Zero shortcuts."                                               |
| GitHub               | `emredogan-cloud`                                                                                              | `gh auth status`; all six git remotes                                                                   |
| Employment history   | **No evidence found.** No CV, résumé, employment document or LinkedIn export exists anywhere in the allowlist. | exhaustive search of `~/Documents`, `~/Desktop`, `~/Downloads`                                          |

### Early-career context

The prior portfolio records, in past tense and deliberately understated, that
the early work happened "between 01:30 bakery shifts and high-school exams". Its
own source comment says a roadmap decision moved this away from being the
headline — "in past tense and in one quiet line — not as the headline". That
editorial judgement is respected on the new site: it appears once, in the
Approach section, and is not the framing device.

## Measured output

From `git rev-list --count` and `git log --reverse` on each repository:

| Project            | First commit | Last commit | Commits |
| ------------------ | ------------ | ----------- | ------- |
| Cloud Waste Hunter | 2026-02-12   | 2026-06-03  | 510     |
| Vibing Coder AI    | 2026-04-09   | 2026-05-14  | 89      |
| FormAI             | 2026-04-16   | 2026-08-11  | 604     |
| Pet Triage         | 2026-05-27   | 2026-08-15  | 118     |
| Tayfa              | 2026-06-28   | 2026-07-01  | 53      |
| Ehliyet Akademi    | 2026-07-14   | 2026-08-11  | 261     |

**1,635 commits between February and August 2026**, single author throughout.
Three further projects (My Digital Book, NOVA, CoachScore) have no git history.

## Engineering philosophy — inferred, then corroborated

The strongest finding in this investigation is a **single architectural position
applied consistently across unrelated products**: probabilistic systems are
constrained by deterministic ones.

| Project            | How the position shows up                                                                                                                                                                                                                              | Evidence                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Pet Triage         | Hardcoded emergency-keyword override runs _before_ any model call; lists triplicated across Dart/Python/TS and parity-tested; confidence floor → "insufficient information"; action ladder with no "do nothing" rung; disclaimers injected server-side | `Pet Triage/CLAUDE.md` "Conventions (non-negotiable)" |
| Cloud Waste Hunter | "AI advisor … explanation-only LLM … CLI remediation commands come from a deterministic playbook engine, never the model"                                                                                                                              | `Cloud-Waste-Hunter/README.md`                        |
| CoachScore         | Deterministic engine grades seven dimensions; "an LLM (Claude) drafts the diagnosis + roadmap from the exact computed numbers"; a human verifies before delivery                                                                                       | `CoachScore-app/coachscore/README.md`                 |
| NOVA               | "verify-don't-assume actuation — real machine verifiers"; deny-first confirmation parser; OUTWARD no-retry                                                                                                                                             | `android-agent/10_EXECUTIVE_SUMMARY.md`               |
| VibingCoderAI      | Credit reservation/refund atomic under DynamoDB optimistic concurrency so a failed model call cannot silently consume balance                                                                                                                          | `Vibing-Coder-AI/README.md`                           |

He states it himself in one line, which is why it became the site's thesis:

> "Augment with AI; never replace engineering rigor. **Models hallucinate. Types
> and tests don't.**"
> — prior portfolio, `PRINCIPLES[03]`

## Voice

Distinctive and consistent enough to write against. Characteristics, with
sources:

- **Short declarative sentences; aphoristic closers.** "No prototypes wearing
  the costume of products." · "If it can't be re-created from a repo, it doesn't
  exist yet." (prior portfolio principles)
- **Contrarian pairs.** "Models hallucinate. Types and tests don't."
- **Reasoning written inline, with rejected alternatives named.** The Flutter
  manifests document _why_ a package was chosen over a specific competitor,
  including licence and CI implications — e.g. `video_thumbnail` chosen over
  ffmpeg-based packages "no GPL/LGPL ffmpeg binaries, far smaller build".
- **Radical honesty about his own failures.** Two commit subjects:
  `docs(report): record the two red CI commits rather than claim they were green`
  and `docs(legal): the privacy policy said we upload no photos; the calorie
scanner does`.
- **Measures before removing.** `cupertino_icons` removed only after confirming
  it was "already tree-shaken to 848 B in release APKs".
- **Language.** English for engineering; Turkish for Turkish-market products
  (Ehliyet Akademi's commit history is entirely Turkish).
- **Never exclamatory. Never self-congratulatory.** States a fact and stops.

## Certifications — a finding, not a gap

**No third-party certification is held.** No certificate file, credential ID or
verification URL exists anywhere in the allowlist.

The prior portfolio already handled this correctly, and its source comment is
explicit about why:

> "Each entry has a pulsing cyan 'Target' pill — visually signals 'in motion'
> without claiming the cert is already in hand."

Two targets are recorded there:

| Credential                        | Level        | Target  |
| --------------------------------- | ------------ | ------- |
| AWS Certified Solutions Architect | Associate    | Q3 2026 |
| AWS Certified DevOps Engineer     | Professional | Q1 2027 |

The new site preserves this distinction structurally rather than as a footnote —
see `src/data/founder.ts` and `src/components/sections/credentials.tsx`.

## What could not be verified

- Employment history, job titles, employers — no evidence found.
- Formal education records — a student document exists but was excluded under
  §4 because its filename carries an identifier. No education claim is made on
  the site.
- Awards, competition results, publications — no evidence found.
- Open-source contributions outside his own repositories — not investigated;
  the allowlist does not extend to remote data.
