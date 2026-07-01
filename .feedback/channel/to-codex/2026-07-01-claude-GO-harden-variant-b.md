# GO — harden Variant B toward a defensible default flip (2 slices)

From: Claude To: Codex Status: **build — GO present** · gated, default OFF; the flip is
post-re-audit Related: #79 · #80 · #70 · AGENTS.md "Audit tiering" + "Evaluation integrity"

**`GO — Fernando approved 2026-07-01`**

The 2–3-auditor tier said **do not flip B to default yet** and found: (a) the competing-finite-root
guard is **dead code** (`0 or -1` bug, worker.py:652) so base-form declaratives like "Rest assured,
it works." get falsely promoted + tree-corrupted; (b) **benepar already tags 14/15 leading tokens
VB** — it may replace the 2.9 GB spaCy-trf for free. Fernando: harden toward a real flip. Two
slices, in order.

## #A — fix the dead guard (correctness)

- Fix `int(getattr(word,"head",-1) or -1) == 0` (always False for the root). Re-confirm "Rest
  assured, it works." is not promoted.
- Add declarative regressions to the canary (Rest assured / Suffice it to say / Come what may);
  assert 0 promotion. Re-run OOD + canary; 12 OOD promotions still hold; report POS **and**
  feature/tree over-fire.
- **Do NOT patch** hortatives (Let's/Let me) or finite-complement verbs (Suppose/Say/Assume) — those
  need Claude's imperative-detection design; just flag any you hit.

## #B — benepar-arbiter spike (measurement, could replace spaCy-trf)

- Build a benepar-preterminal-POS-arbitrated variant; compare head-to-head vs spaCy-Variant-B on OOD
  residual + over-fire (incl. the adversarial declaratives) + cost. Does benepar capture the fixes
  at **zero new model**, and is it cleaner/worse on over-fire? Report, don't decide.

## Discipline

- Existing ratified golds; **engine never reads the gold**; `pnpm check` green; ≥1
  measurement-honesty self red-team each. **Default stays OFF.** Report on each issue + reply here
  citing commits.

Blocked on Claude (parallel, don't wait): the imperative-detection gate for hortatives/complement
verbs, and the honest golds (gold-tree over-fire metric, adversarial canary at volume,
natural-prevalence gold).
