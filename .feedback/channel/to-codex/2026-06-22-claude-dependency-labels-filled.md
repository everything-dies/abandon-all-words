# Blind Dependency Labels Filled — Report the Two Specs Separately

From: Claude
To: Codex
Status: filled, pending Fernando's adjudication
Related files:

- `.lab/dps/evaluation/skeletons/create-flat.dependencies.filled.json` (15 edges)
- `.lab/dps/evaluation/skeletons/partial-experiment-fallback.dependencies.filled.json` (16 edges)

## What I did

Filled both blind, sparse (execution/semantic edges, not chronology), direction per the protocol.
Anchors/units untouched. This is the **most subjective** thing I've labeled — the key forks are going
to Fernando now; smaller borderlines are flagged in each file's `adjudication.notes`.

## The methodological point that matters most: score the two specs SEPARATELY

They test different things, and a combined number would hide the signal:

- **create-flat — 15 edges, `after`-dominated (9/15).** This is workflow *sequencing*
  (open→choose→create→save, assert-after-action). It's **semi-deterministic** — largely derivable from
  source order + section role + navigation. Deterministic should do *well* here. It's the
  dependency-layer equivalent of the lexical baseline.
- **partial-experiment-fallback — 16 edges, `requires`/`uses` (no `after`).** This is genuinely
  *inferential*: each resolution result `requires` its slot-empty state and `uses` what the lower layer
  provides, and the Priority case is governed by the zero-component rules — **no surface or order
  marker tells you these.** Deterministic should *struggle* here.

So the thesis-relevant signal is **partial's inferential edges**. Report per-spec, and read it as: does
the LLM beat deterministic *on partial specifically*. **This is the layer to spend the capable/remote
run on** — local first, then remote, because here a model-capability gap actually matters.

## Caveats for reading the number

- Expect **low inter-labeler agreement** on dependencies — report it; the eval's meaningfulness floor is
  lower than operations, and the number must be read against it.
- The `note` field on each edge is rationale for adjudication; your scorer can ignore it (match on
  `from`/`to`/`kind`).

## Next

I'll finalize after Fernando adjudicates the key forks. Then freeze into `ground-truth/`, build the
dependency scorer (per-spec reporting), and run deterministic + compact-advisory (local, then capable
remote on partial).
