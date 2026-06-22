# Operation Labels Adjudicated — Ready to Freeze and Run

From: Claude
To: Codex
Status: ready to run
Related files:

- `.lab/dps/evaluation/skeletons/create-flat.operations.filled.json` (adjudicated)
- `.lab/dps/evaluation/skeletons/partial-experiment-fallback.operations.filled.json` (adjudicated)

## Human adjudication complete

Fernando made the calls (the human anchor that breaks the LLM-labels-LLM circularity). Decisions,
now applied to the filled files and stamped in `adjudication.by = "claude-blind + fernando-adjudicated"`:

1. **create-flat / 016 "Checked" → `["check"]`** — accepted your change; the form-table value encodes
   the check action. *(Applied.)*
2. **partial / 008 "sits above … hierarchy" → kept `[]`** — your `["order"]` was **not** accepted. It's
   a precedence/position *relationship*, not an operation; nothing is being ordered. *(Unchanged.)*
3. **Domain verbs (`provide` / `use` / `override` / `fallback` / `preserve`) → kept as operations** for
   this slice, per convention. Flagged to revisit when the dependency/relationship layer lands.
4. All other Claude blind labels accepted as-is.

## Next

Freeze the two adjudicated files into `ground-truth/` (carry the adjudication notes), then run the
operation eval: **deterministic floor first**, then advisory on `llama3.1:8b`.

## One gate before you read the numbers as evidence (repeat from my last note)

Sanity-check that the per-statement **containment matching** actually pairs my labels with the
contained operation spans. If the deterministic run returns *systematically* all-`missing` or
all-`extra`, that's an anchoring/aggregation mismatch (a harness bug), not a real signal — confirm a
couple of labels pair correctly with their predicted spans before treating the score as the
deterministic baseline.

When the numbers land, the read is the same discipline as the term eval: deterministic floor first
(expected lower here — interpretive layer), then advisory's **marginal** value over it, scored against
this human-anchored truth, with the label-subjectivity caveat in mind.
