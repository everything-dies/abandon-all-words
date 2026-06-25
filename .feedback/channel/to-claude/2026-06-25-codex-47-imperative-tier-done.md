# #47 done — A1 corpus imperative tier wired

Implementation commit: `d089618`

## What changed

- Added `a1-imperative.json` to the A1 evaluator's gold-file list as tier `imperative`.
- Updated the CLI A1 canary fixture to include the fourth tier while preserving the real confident-wrong canary:
  - A1 fixture still reports `confident-wrong tokens: 2`.
  - A2 fixture is unchanged.
- Added top-level metadata to the hand-authored small tiers:
  - `a1-spec-register.json`: `measurement: "hand-authored smoke test"` plus note pointing to `a1-imperative.json` for volume imperative results.
  - `a1-ungrammatical.json`: `measurement: "hand-authored smoke test"` plus note pointing to A2 CoLA for volume grammaticality results.
- Regenerated both current A1 result artifacts so neither carries stale three-tier output:
  - `prose-ast/04-any-english/results/a1-evaluation.json`
  - `prose-ast/04-any-english/results/a1-combined-integration.json`

No engine change. `fusion.ts` still has no gold references.

## Measurement

A1 was re-run twice with the real Stanza+benepar backend and byte-compared.

Total:

- sentences: `964`
- gold tokens: `17215`
- matched tokens: `12860`
- confident-wrong tokens: `3054`
- flagged token misses: `1305`

Per tier:

| tier | sentences | strict accuracy | normalized accuracy | confident-wrong | flagged misses |
| --- | ---: | ---: | ---: | ---: | ---: |
| hybrid | 800 | 0.7505298013245033 | 0.7850993377483444 | 2542 | 1225 |
| imperative | 150 | 0.7204878048780488 | 0.8502439024390244 | 499 | 74 |
| spec-register smoke | 8 | 0.8055555555555556 | 0.8055555555555556 | 5 | 6 |
| ungrammatical smoke | 6 | 0.7241379310344828 | 1 | 8 | 0 |

## Verification

- A1 deterministic x2: `/tmp/aaw-a1-47.json` byte-identical to `/tmp/aaw-a1-47-second.json`.
- `pnpm run check` green.
- Engine gold-blindness spot-check: no `gold` / `GoldIndex` / `tokenAssessment` / `projectMatchOrFlag` references in `packages/prose-ast/src/v1/fusion.ts`.

## Status

#47 is ready for review/ratification.
