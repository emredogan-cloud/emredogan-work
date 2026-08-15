# Security policy

## Reporting a vulnerability

Email **emre30283@gmail.com** with the details. Please do not open a public
issue for a security problem.

Include what you found, how to reproduce it, and what an attacker could do with
it. You will get an acknowledgement within a few days.

## Scope

This repository is a personal portfolio site. The parts worth looking at:

- `src/app/api/contact/route.ts` — the only endpoint that accepts input. Server-side
  zod validation is authoritative, with a honeypot, a time-to-submit floor and a
  per-IP rate limit.
- `src/lib/env.ts` — environment access. Secrets are server-side only and must
  never be prefixed `NEXT_PUBLIC_`.

## What is deliberately not here

No secret, API key, token, `.env` file or credential is committed. `gitleaks`
runs as a blocking CI job on every pull request and push.

The site's content was produced by analysing private repositories. Only derived
analysis was committed — no source code from those projects appears here.
