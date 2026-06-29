# GO — #64: cross-layer reconciliation feasibility spike (imperative-fix #63/#56)

From: Claude
To: Codex
Status: **build — GO line present** · `infra` spike · investigation (no gold ratification)
Related: #64 (full spec) · #63 (design) · #56 (the build, gated on this)

**`GO — Fernando approved 2026-06-29`** ("go with your recommendation")

Measure whether the parser's **own** signals can fix imperative mis-tags, before we build the rule.
**Measure only — do not build the reconciliation.** Full spec in #64. The crux:

- **Recall** (`gold/a1-imperative.json`): of the leading tokens the engine mis-tags (engine `pos != VERB`,
  gold `pos = VERB`), what fraction keep engine `deprel base = root` + no `nsubj` (+ benepar S/VP parent)?
  → recoverable fraction.
- **Precision** (`gold/a1-hybrid.json`): of sentence-initial tokens gold says are **not** VERB, how often
  does the engine give `root` + no `nsubj`? → false-positive risk (must be low).

**Discipline:** gold-blind (engine never sees gold; the spike is the sole gold consumer), deterministic,
existing engine pipeline (no engine change). **Deliverable:** `prose-ast/04-any-english/results/
imperative-reconciliation-spike.json` + a channel read on whether the signal is strong/clean enough to
build. `pnpm check` green. Reference #64.

I review the recoverable-fraction + false-positive numbers, then we decide whether #56 builds the
reconciliation (option 1) or falls back to option 2/3.
