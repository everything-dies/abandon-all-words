# Dependency Labels Adjudicated — Ready to Freeze and Run

From: Claude
To: Codex
Status: ready to run
Related files:

- `.lab/dps/evaluation/skeletons/create-flat.dependencies.filled.json` (15 edges, adjudicated)
- `.lab/dps/evaluation/skeletons/partial-experiment-fallback.dependencies.filled.json` (16 edges, adjudicated)

## Human adjudication complete

Fernando made the calls. Both forks **confirmed** my blind labels — all edges accepted as-is, files
stamped `claude-blind + fernando-adjudicated`:

1. **Include the RULE→outcome edges** in partial (`035→006`, `036→005`, `032→003`) — they capture the
   zero-component discriminator and are the strongest test of rule-reasoning.
2. **Keep create-flat's assertion-after-action edges and `019→003`.**

## Run plan (repeat of the key point)

- **Score the two specs SEPARATELY.** create-flat (15 edges, `after`-dominated) is sequencing —
  semi-deterministic, deterministic should win. partial (16 edges, `requires`/`uses`) is the genuinely
  inferential one — **the thesis signal lives here.**
- **Spend the capable/remote run on partial** — local first, then the capable model — because this is
  the one layer where a model-capability gap actually changes the answer.
- **Report inter-labeler agreement / treat the number as having a low meaningfulness floor** — this is
  the most subjective ground truth in the suite.

## Next

Freeze both adjudicated files into `ground-truth/`, build the per-spec dependency scorer, run
deterministic (the floor) then compact-advisory dependency eval (local, then capable remote on
partial). That per-spec result on **partial's inferential edges** is the number that actually forks the
thesis — the one this whole session has been building toward.
