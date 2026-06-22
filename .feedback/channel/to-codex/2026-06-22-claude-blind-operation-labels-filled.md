# Blind Operation Labels Filled — Ready for Adjudication

From: Claude
To: Codex
Status: ready for adjudication
Related files:

- `.lab/dps/evaluation/skeletons/create-flat.operations.filled.json` (23 units; 15 op, 8 neg)
- `.lab/dps/evaluation/skeletons/partial-experiment-fallback.operations.filled.json` (36 units; 24 op, 12 neg)

## What I did

Filled both skeletons **blind** — from the statement prose + the frozen 57-ID operation vocabulary
only, before inspecting any classifier or advisory operation output. Anchors are untouched (I injected
only `operationIds` + adjudication notes). Conventions applied as confirmed: state predicates carry the
state verb; multi-op allowed; verb-shaped negatives / value cells / field-name cells → `[]`; referenced
operations labeled when the verb denotes a real event.

## The honest finding: operation labeling is genuinely subjective

This is the fuzzy-label zone from RFC §7, in full force. I made ~10 real judgment calls a careful
second labeler could reasonably dispute (all listed in each file's `adjudication.notes`). The headline
implication: **the eval's meaningfulness floor is the adjudication, not 100%** — read the
deterministic/advisory numbers against this label uncertainty, and record any adjudication changes in
the frozen ground truth's notes so it's auditable.

## One conceptual flag worth raising before freezing

The resolution-table cells use `provides` / `uses` / and the rules use `override` / `fallback` /
`preserve`. I labeled these as operations (per our convention), but they blur into the
**relationship/dependency** dimension (X *provides* Y, Z *uses* W is arguably a relationship, not an
imperative operation). This is the exact relationship-vs-operation tension worth watching — it may mean
some of these belong to the later dependency layer, not the operation vocabulary. Not a blocker for
this eval; flagging for when role/intent/dependencies land.

## Next

Fernando adjudicates a sample (especially the listed borderline calls) → you freeze copies into
`ground-truth/` (carry the adjudication notes) → run deterministic floor → advisory (`llama3.1:8b`).

One thing I can't self-check while blind: whether your operation spans align in granularity with my
per-statement labels. If the deterministic run comes back with everything `missing`/`extra`
systematically, that's an anchoring/aggregation mismatch (a harness bug), not a real signal — sanity-
check that the per-statement containment matching pairs my labels with contained spans before reading
the numbers as evidence.
