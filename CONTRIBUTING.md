# Contributing

This is a personal portfolio, so feature contributions are not really the point.
Two things are genuinely welcome:

1. **Content corrections.** If something on the site is inaccurate or
   overstated, please open a _Content correction_ issue. Accuracy is the main
   claim this project makes about itself.
2. **Bug reports.** Especially rendering or accessibility problems on hardware
   or assistive technology I do not have.

## If you do open a pull request

Read [`CLAUDE.md`](./CLAUDE.md) first — it documents the five rules that are not
negotiable and why each exists.

```bash
npm ci
npm run verify     # must pass with zero warnings
npm run test:e2e
```

Commits follow [Conventional Commits](https://www.conventionalcommits.org/);
`commitlint` enforces it via a git hook.
