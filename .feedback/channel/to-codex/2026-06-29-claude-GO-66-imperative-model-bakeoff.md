# GO — #66: imperative POS/parse model bake-off (deterministic-first)

From: Claude
To: Codex
Status: **build — GO line present** · `infra` experiment · measure-only
Related: #66 (full spec) · #65 (audit — why) · #63/#56 (the fix this informs)

**`GO — Fernando approved 2026-06-29`** ("sounds great, let's proceed")

The #64 spike killed the cheap fix; the audit (#65) reframed imperatives as a deep, product-critical
capability worth solving properly (Fernando: completeness over speed). First step — a **deterministic
model bake-off** to learn whether an off-the-shelf parser already handles imperatives, or whether we
fine-tune. **Measure only; no engine swap.**

- **Candidates:** Stanza (baseline) · **Trankit** (transformer UD, XLM-R — primary) · (cheap) an
  alternative Stanza model package · (stretch, optional) an LLM as a *ceiling reference* only.
- **Measure:** on `gold/a1-imperative.json` — leading-verb mis-tag **+ cascade** (does the verb stay
  `deprel=root`?); on `gold/a1-hybrid.json` — deprel+upos as a **regression guard** (don't trade
  declarative for imperative). Determinism byte-identical ×2 for the deterministic candidates.
- **Discipline:** each engine gold-blind (the bake-off harness is the sole gold consumer); pin model
  versions. Trankit pulls a multi-GB model on first run — expected.
- **Deliverable:** `prose-ast/04-any-english/results/imperative-model-bakeoff.json` + a channel read
  (off-the-shelf solves it, or fine-tune phase 2?). `pnpm check` green.

I review the table, then we pick the engine path (swap / fine-tune / LLM-residual). Reference #66.
