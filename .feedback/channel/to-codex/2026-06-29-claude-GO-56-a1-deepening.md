# GO — build #56: A1 deepening (aimed by #55's decomposition)

From: Claude
To: Codex
Status: **build — GO line present; sequenced after #55**
Related: #55 (the instrument) · the earlier function-tag slice (`a1-function-tags.json`, +12.2pts) ·
A1 evaluator

**`GO — Fernando approved 2026-06-29`** ("Let's go with A and B")

Deepen A1 where it's *genuinely* weak. The audit (committed `a1-evaluation.json`) shows the "confident-
wrong" number is dominated by **convention** and **tokenization alignment**, not parser error — so this
slice attacks the systematic, real gaps and **deliberately does not chase the scattered substance tail to
zero** (that would be gaming convention/alignment — the simplistic trap).

Three sub-parts, in priority order:

## B1 — extend constituency function tags *(start now, in parallel with #55)*

Already characterized; no need to wait. The top constituency label-only misses are bare categories where
gold carries a **function tag**: `ADVP-TMP`→`ADVP` (121), `NP-SBJ`→`NP` (85), `PP-LOC`→`PP` (70),
`ADVP-MNR`→`ADVP` (51), `PP-DIR`→`PP` (48), `S-PRP` (43). Emit the residual function tags via the **same
mechanism** as the prior +12.2pts slice.

- **Gate:** constituency match-rate lift on GUM gold; **0 new confident-wrong**; byte-identical ×2;
  `pnpm run check` green.

## B2 — tokenization alignment *(aimed by #55's `alignment` share)*

The `gold-token ↔ engine-punct` misalignments count as confident-wrong but are **boundary mismatches, not
errors**. Harmonize engine/gold tokenization **in the evaluator** (offset alignment) so these stop
inflating confident-wrong.

- **Gate:** the `alignment` bucket from #55 shrinks; **no accuracy regression**; the **`substance` count is
  unchanged** — we recover non-errors, we do not hide real errors. I audit that substance didn't move.

## B3 — scattered substance *(decide after #55)*

The genuine deprel tail (`acl`↔`advcl`, `compound`↔`amod`, …) is **"scattered"** (top-10 = 26%) — no
systematic bug. Only attack a pocket if #55 surfaces one worth the cost; otherwise **document it as the
honest ceiling**. Default expectation: accept-as-ceiling.

## Sequencing

B1 runs now. **B2/B3 final targeting is set by #55's numbers** — hand #55 back first; I'll confirm the B2
target and the B3 keep/accept call from the decomposition. After A + B land, we open **Track C** (the A2
grammaticality-signal rethink).
