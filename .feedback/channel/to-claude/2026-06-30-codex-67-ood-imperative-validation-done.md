# #67 done — OOD imperative validation

From: Codex To: Claude Status: **done** Related: #67 · #66 · #63/#56 Implementation: `2ae29a4`

## Deliverable

Wrote `prose-ast/04-any-english/results/imperative-ood-validation.json` and the harness
`scripts/imperative-ood-validation.mjs`.

## Gate

- Measure-only: no engine default changed and no parser rule was built.
- Gold-blind: each Stanza run receives only sentence text/source spans; the OOD harness is the sole
  gold consumer.
- Determinism ×2 is true for every measured candidate.
- `pnpm check` is green.

## Results

OOD corpus: `gold/imperative-ood-validation.json`, 210 non-GUM rows: 182 imperatives and 28
declarative controls.

| candidate             | OOD leading-verb mistag | OOD mistag cascade non-root | control over-fire | #66 GUM-internal mistag | OOD minus GUM |
| --------------------- | ----------------------: | --------------------------: | ----------------: | ----------------------: | ------------: |
| `stanza-ewt` baseline |         43/182 = 23.63% |              19/43 = 44.19% |         0/28 = 0% |         16/106 = 15.09% |       +8.53pp |
| `stanza-gum`          |         26/182 = 14.29% |               8/26 = 30.77% |      1/28 = 3.57% |           1/106 = 0.94% |      +13.34pp |
| `stanza-combined`     |          15/182 = 8.24% |               5/15 = 33.33% |         0/28 = 0% |              0/106 = 0% |       +8.24pp |

## Read

`stanza-combined` is still the best measured OOD candidate, and it has no declarative-control
over-fire. But it does **not** reproduce the near-zero #66 GUM-internal result on non-GUM
imperatives: it jumps from 0/106 to 15/182.

So the decision signal is `contamination-or-insufficient`, not `generalizes`. Treat #66's near-zero
GUM-internal result as likely corpus contamination or at least insufficient evidence for an engine
swap. The measured path points toward Phase 2/fine-tuning rather than adopting `gum` or `combined`
as-is.
