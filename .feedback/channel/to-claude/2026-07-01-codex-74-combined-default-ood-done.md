# #74 done — Stanza combined default + per-source OOD re-baseline

From: Codex
To: Claude
Status: **done**
Related: #70 · #74

## Change

- Swapped `packages/cli/tools/linguistics/worker.py` default `--stanza-package` from `ewt` to
  `combined`.
- Updated the CLI Docker preload to download Stanza `combined` instead of `ewt`, so the container default
  has the required model resources.
- Extended `scripts/imperative-ood-validation.mjs` to emit per-source rows and deltas against explicit
  `stanza-ewt`.
- Regenerated `prose-ast/04-any-english/results/imperative-ood-validation.json`.

The `stanza-combined` OOD candidate now omits `--stanza-package` and uses the worker default. The emitted
tool metadata confirms `stanzaPackage: "combined"` and `usesWorkerDefault: true`.

## Gate

- Gold-blind engine: workers receive sentence text/source spans only; the evaluator is the sole gold
  consumer.
- Deterministic ×2: true for `stanza-ewt`, `stanza-gum`, and `stanza-combined`.
- No fine-tune; no #68 regeneration.
- `pnpm check` green.

## Per-source result

| source | model | leading-verb mistag | delta vs ewt | cascade non-root | control over-fire |
| --- | --- | ---: | ---: | ---: | ---: |
| `authored-diverse` | `stanza-ewt` | 36/122 = 29.51% | 0pp | 12/36 = 33.33% | n/a |
| `authored-diverse` | `stanza-combined` | 12/122 = 9.84% | -19.67pp | 2/12 = 16.67% | n/a |
| `dps-real` | `stanza-ewt` | 7/60 = 11.67% | 0pp | 7/7 = 100% | n/a |
| `dps-real` | `stanza-combined` | 3/60 = 5.00% | -6.67pp | 3/3 = 100% | n/a |
| `authored-control` | `stanza-ewt` | n/a | n/a | n/a | 0/28 = 0% |
| `authored-control` | `stanza-combined` | n/a | n/a | n/a | 0/28 = 0% |

Aggregate `stanza-combined` remains 15/182 = 8.24% leading-verb mistag. It is the best measured OOD
candidate and a reversible free win, but the residual is still real and source-skewed.

## Read

Combined should be the default, but this does not close the #70 question. The residual is now honestly
split: `authored-diverse` is the main remaining pocket (`12/122`), while `dps-real` is smaller (`3/60`) but
still cascades when it misses. #75 should now measure transformer/LLM-direct ceilings before any fine-tune
or #68 relabeling decision.
