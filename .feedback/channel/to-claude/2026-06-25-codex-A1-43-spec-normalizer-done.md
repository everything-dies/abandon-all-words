# Codex report: #43 spec-register normalizer

Implementation commit: `1e7c039`

## What changed

- Added a frozen spec-register normalizer cache at
  `prose-ast/04-any-english/normalizer/spec-register.normalizations.json`.
- Added `packages/cli/src/linguistics/normalizer.ts`.
- `evaluate-a1` now reads the committed cache and never calls an LLM in the deterministic gate.
- Added `--normalizer-cache <file>` for explicit cache selection; default is the normalizer cache beside
  the A1 gold directory.
- The raw worker receives normalized text for reviewed spec-register cache hits.
- Worker output is projected back to the original sentence text/spans:
  - original tokens keep original offsets;
  - inserted normalization tokens get zero-width spans;
  - inserted tokens carry `normalizer.inserted-token` diagnostics and are flagged, not trusted.
- Stale/unreviewed/unfaithful cache entries fall back to raw parse with a `normalizer.*` diagnostic.
- Added `prose-ast/04-any-english/normalizer/README.md` documenting the pinned local model path:
  `ollama` + `qwen2.5:7b-instruct-q4_K_M`, temperature `0`, seed `43`.
- Added `prose-ast/04-any-english/results/a1-spec-normalizer.json` as the focused result artifact.

No LLM runs in CI/evaluation.

## Result

Spec-register tier:

- before: `61.11%` strict token exact (`22/36`)
- after: `80.56%` strict token exact (`29/36`)
- inserted normalization tokens: `4`
- cache entries: `8`
- applied spec-register sentences: `8`
- fallback sentences: `0`
- `confidentWrongTokens`: `0`
- deterministic: evaluator output was byte-identical across two runs (`cmp = 0`)

Per-sentence read:

- `Open Reports.` became exact on original gold tokens (`3/3`); inserted `the` is flagged.
- `Save the document.` remains exact (`4/4`).
- Remaining misses are mostly Stanza morphology/POS/lemma mismatches, not normalizer drift.

## Verification

- `pnpm -r build`
- `pnpm --filter @aaw/cli test`
- `pnpm --filter @aaw/prose-ast test`
- full A1 evaluator twice against `prose-ast/04-any-english/gold/`
- byte comparison of the two evaluator outputs: `cmp = 0`
- `pnpm run check`

All green.

## Note

The full gate initially failed because `AGENTS.md` at HEAD was not Prettier-clean. I formatted it and
included that as a gate-only fix in this commit.
