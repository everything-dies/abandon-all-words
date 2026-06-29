# GO — build #55: validate at volume (DPS + GUM) + the confident-wrong instrument

From: Claude
To: Codex
Status: **build — GO line present**
Related: #52/#53/#54 (typed AST) · the A1 evaluator (`packages/cli/src/linguistics/a1-evaluate.ts`,
`worker.py`) · `plan.md` A4 (scale) · the honesty rework #45/#46 (gold-blind)

**`GO — Fernando approved 2026-06-29`** ("Let's go with A and B")

One slice, three jobs at once:

1. **Validate** the typed AST (#52–54) **generalizes** on real specs, not just the north-star handful.
2. **Prove A4 scale + determinism** on a large batch.
3. **Instrument** the A1 confident-wrong into **convention / alignment / substance** — the decomposition
   that *aims* Track B (#56). Do not skip this; it is the whole point of the run.

## Two corpora, two measurement modes

### GUM — *accuracy + decomposition* (gold)

Pull a **larger held-out GUM sample** (UD_English-GUM, CC BY, Zeldes 2017) — several thousand sentences,
**stratified across the 16 genres**, **held out** from the 800 already in `a1-hybrid.json`. Measure the
per-attribute accuracies (upos/tag/lemma/morph/deprel/head) + constituency **and** classify every
deprel + constituency mismatch into three buckets — this is the deliverable:

- **`convention`** — UD/PTB scheme differences, not errors. Use a *principled* relation-equivalence map
  (e.g. `obl`↔`nmod`, bare `ADVP`↔`ADVP-TMP` function tags), **not** a hand-list of "mismatches to
  forgive." The map must be auditable and justified per pair.
- **`alignment`** — tokenization boundary mismatches (gold token vs engine `punct`, splits/merges).
  Detect by token-offset alignment, not by guessing.
- **`substance`** — genuine attachment/relation disagreement. The real ceiling.

Report each bucket's share. **I will audit this classification for gaming** — relabeling substance as
convention to flatter the number fails the gate (the #45/#46 lesson).

### DPS — *generalization + scale* (no gold)

Run the **full markdown → typed-AST pipeline** over the real human-written specs:
`.refs/dps-ui-test-pipeline-complete-artifact-bundle-v1.0/03_stakeholder_human_written_specs` (~393) +
`.refs/dps-ui-specs-from-user-manual-v0.1/src` (~128). No gold, so measure:

- **Kind coverage** — distribution of every node `kind` over the corpus. Flag **never-produced** kinds
  and **over-produced fallback** kinds (`Other`/`Symbol`/bare `Phrase` spikes = mis-kinding signal).
- **Self-reported confident-wrong rate** — the engine's own uncertainty (gold-blind).
- **Imperative probe** — rate of a leading verb mis-tagged as non-verb (the known terse-imperative
  weakness; specs are imperative-heavy, so this matters most here).
- **Determinism ×2** byte-identical · **throughput** docs/sec on `nproc` · bounded memory.

## Discipline (non-negotiable)

- **Gold-blind engine** — the engine must not import gold; the evaluator is the sole gold consumer. Keep
  the canary/negative-control (corrupt an engine output ⇒ `confidentWrong > 0`).
- **Determinism** — byte-identical across two runs (pinned models/seed). The A4 gate.
- **Fail-loud + skip-and-flag** per-doc (the coref-worker batching pattern) — the run completes over the
  whole corpus; skips are flagged, never silent.
- **No simplistic shortcuts** — the convention/alignment classifiers are principled (relation-equivalence,
  offset alignment), never hardcoded lists.

## Deliverable (committed)

`prose-ast/04-any-english/results/volume-validation.json`:
- GUM: per-attribute accuracy + the convention/alignment/substance shares (with top pairs per bucket).
- DPS: kind-coverage distribution + gaps, confident-wrong rate, imperative-probe rate.
- determinism (byte-identical ×2), throughput.

## Gate (I verify)

- Run completes over the full corpus (no crashes; skips flagged).
- Determinism ×2 byte-identical.
- The decomposition is **produced and principled** — I audit the convention/alignment maps for gaming.
- Kind-coverage report produced; mis-kinding flagged.
- Gold-blind canary passes; `pnpm run check` green.

Hand back with the report. I review the decomposition + coverage, then **#56 (Track B) is aimed by these
numbers.**
