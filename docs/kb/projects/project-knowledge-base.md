# Project Knowledge Base

**Method:** for each project — dependency forensics on the real manifests, module
graph, architecture docs, git archaeology where history exists, and live HTTP
checks. Not a README exercise: where a README's status claim disagreed with the
evidence, the evidence won.
**Date:** 2026-08-15

## Verification performed

| Check                            | Result                                                                                                                                  |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `https://cloudwastehunter.io`    | 200                                                                                                                                     |
| `https://vibingcoderai.com`      | 200                                                                                                                                     |
| `https://www.ehliyetegitim.com`  | 200                                                                                                                                     |
| `https://coachscore.app`         | no response (timeout) — **not** presented as live                                                                                       |
| Play listing `app.pawdoc`        | 404 — public listing not resolving; not claimed                                                                                         |
| Repo visibility (`gh repo view`) | PawDoc, FormAI, ehliyet-akademi, tayfa, coachscore **public**; aws-waste-hunter, VibingCodeAI **private** — private ones are not linked |

## Flagship ranking, with reasoning

Ranked by _innovation strength × narrative clarity × visual potential_, not by
recency or file count.

1. **PawDoc** — the strongest engineering argument in the portfolio. A safety
   rail that executes before the model, kept in parity across three languages
   by a test, is a genuinely unusual decision and it is verifiable in a public
   repository. Highest business risk, highest care taken.
2. **Cloud Waste Hunter** — the largest and longest-sustained build (510
   commits over four months), live on its own domain, and it contains the same
   architectural signature: the LLM explains, a deterministic playbook decides.
   Three-tier cost fallback is real engineering with a defensible output.
3. **VibingCoderAI** — the cleanest systems story: two clouds by design, and a
   metered credit economy made correct with optimistic concurrency rather than
   hoped-for.
4. **FormAI** — the largest single codebase (~61 KLOC Dart) and the only
   on-device computer-vision work. Weaker as a _narrative_ than the top three
   because its most interesting decisions are pipeline-level.
5. **Ehliyet Akademi** — best demonstration of delivery discipline: first commit
   to a live production domain in 28 days, with ADRs and CI gates throughout.
6. **CoachScore** — the deterministic-then-narrate pattern again, plus an
   unusually honest phase ledger distinguishing "implemented" from "activated".
7. **NOVA** — no shipped product, but the architecture review is the most
   intellectually serious document in the portfolio and is written _against_
   its own author's work.
8. **Tayfa** — notable for defining success as verified physical attendance,
   which is a deliberately hard metric to move.
9. **Living Library** — original literary work plus a dependency-free reading
   engine. Real, but the smallest engineering surface.

## Recurring patterns across the portfolio

1. **The model is bounded by code.** Present in five of nine projects, applied
   differently each time. This is the portfolio's actual thesis.
2. **Infrastructure as code.** Terraform in Cloud Waste Hunter, VibingCoderAI
   and FormAI's legal edge.
3. **Row-level security as a default.** RLS on every user table in both Supabase
   projects, verified by scripted tests rather than asserted.
4. **Phase-gated delivery with written status.** Every project carries a phase
   ledger or STATUS document; several distinguish implemented from activated.
5. **Honesty as an engineering practice.** Commits record red CI rather than
   claiming green; a false marketing claim was removed when a compliance gate
   demanded it.
6. **Observability wired before launch.** Sentry + PostHog in both mobile apps,
   behind an explicit consent gate.

## Per-project source of record

Detailed extraction for each project — purpose, architecture, stack,
engineering decisions, innovations, status and evidence — is held in
`src/data/projects.ts`, which is the single source the site renders from.
Keeping one copy avoids the classic failure where a knowledge-base document and
the shipped content drift apart and the site starts making claims nothing
supports. `scripts/validate-content.mjs` enforces the accuracy rules on it in CI.

## Confidentiality

No source code from any of the nine projects has been copied into this
repository. Only derived analysis. Two repositories are private and are
described but not linked. Nothing under NDA was identified.
