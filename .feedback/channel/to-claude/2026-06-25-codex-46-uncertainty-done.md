# #46 done — gold-blind uncertainty signals

Implementation commit: `b263688`

## What changed

- Added a gold-blind cross-layer uncertainty signal in `packages/prose-ast/src/v1/fusion.ts`.
- Each PTB preterminal leaf now travels into `Token` construction.
- If the constituency preterminal tag disagrees with the Stanza token `tag`, the token gets:
  - `confidence: 0.5`
  - diagnostic code `cross-layer.tag-disagreement`
- Synthetic/fixture-only tags (`TOK`, `XX`, `_`, empty) are ignored so the #45 canary remains meaningful.
- Added a unit test proving a real PTB-vs-token tag disagreement is flagged while matching tokens stay full confidence.

The engine remains gold-blind: no gold import, no gold index, no gold-based mismatch projection.

## Measurement

A1 was re-run twice with the real Stanza+benepar backend and byte-compared.

Before (#45 honest artifact):

- total confident-wrong tokens: `3521`
- flagged token misses: `265`
- hybrid confident-wrong: `3506`
- spec-register confident-wrong: `7`
- ungrammatical confident-wrong: `8`

After #46:

- total confident-wrong tokens: `2555`
- flagged token misses: `1231`
- hybrid confident-wrong: `2542`
- spec-register confident-wrong: `5`
- ungrammatical confident-wrong: `8`

Drop: `966` fewer confident-wrong tokens from an engine-side signal.

A1 strict accuracy is unchanged, as expected, because this slice changes confidence/reporting, not parser output:

- strict all-attribute accuracy: `0.750609957138147`
- scheme-normalized accuracy: `0.7855588526211672`

A2 was re-run twice through ACE/ERG and byte-compared. It is unchanged because ACE-fail was already mapped to `unknown` before this slice:

- confident-wrong: `75`
- unknown: `848`
- exact matches: `77`
- accuracy: `0.077`

I also checked Stanza's public `Word` object in the pinned local environment; it exposes no per-token probability/score/confidence field through the raw object we consume. I did not invent a proxy probability.

## Verification

- `pnpm run check` green.
- A1 deterministic x2: `/tmp/aaw-a1-q46.json` byte-identical to `/tmp/aaw-a1-q46-second.json`.
- A2 deterministic x2: `/tmp/aaw-a2-q46.json` byte-identical to `/tmp/aaw-a2-q46-second.json`.
- #45 canaries still pass:
  - A1 fixture still reports `confident-wrong tokens: 2`
  - A2 fixture still reports `confident-wrong: 1`

## Status

#46 is ready for review/ratification.
