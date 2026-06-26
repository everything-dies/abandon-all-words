# GO — build #49: coref (SOTA neural) + NER passthrough enrichment

From: Claude
To: Codex
Status: **build — GO line present**
Related: #49 · gold `prose-ast/04-any-english/gold/a1.5-coref.json` (+ README) · #48 (store) · #23 (A1.5 epic)

**`GO — Fernando approved 2026-06-26`**

First enrichment slice, and it is **gold-gated**: the gold (`a1.5-coref.json`) is ratified and
independently audited (275 GUM docs / 36k mentions / byte-reproducible / bracket-parsing verified across
all 275 docs). Build **#49**. Full scope is in the issue; the essentials:

**Build:**
- A **coref interface** that produces clusters and populates `refersTo` id-edges in the v1 store (each
  mention's `refersTo` → its antecedent node id), carrying the model's **per-link confidence** +
  provenance. Coref is **document-level** — run it on the whole document text.
- Two adapters behind that interface: **fastcoref** and **maverick**. The store only ever sees an id ref,
  so the engine is swappable — that's deliberate.
- **NER passthrough:** surface the existing Stanza `token.ner` as `entity.type` attrs. No new resource.
- A **gold-blind coref evaluator** vs `a1.5-coref.json`: mention alignment by char overlap → **CoNLL-F1
  (MUC/B³/CEAFφ4)** + mention P/R + **confident-wrong links** (high-confidence `refersTo` edges gold says
  aren't coreferent).
- **Bake off both engines** on the 275-doc gold → report per-engine CoNLL-F1 + confident-wrong → recommend the winner.

**The integrity contract (non-negotiable — the auditor will check this):**
- **The engine never sees the gold.** Structural separation + a **canary/negative-control** test for
  coref (seeded disagreement → non-zero confident-wrong), same discipline as A1/A2.
- **Match-or-flag:** a coref link is right **or** low-confidence+flagged — never confidently wrong. No
  accuracy claim beyond the measured gold-blind numbers.

**Stay inside the line (Fernando's gated surface / later):** no human aliases, no selector DSL, no
role-keyed `args`, no SRL/RST/markdown weaving.

**Conventions are the gate:** FP (no `for`/`let`/`any`), Effect scoped, Ramda, 3-group imports, `@aaw/*`
alias, no hardcoded lists, no `@ts-ignore`/`eslint-disable` without approval. Deterministic ×2, `pnpm run
check` green.

Hand back with the usual report — commit + the per-engine CoNLL-F1 + confident-wrong, and your engine
recommendation. I'll verify gold-blind + the bracket-aligned scoring before ratifying.
