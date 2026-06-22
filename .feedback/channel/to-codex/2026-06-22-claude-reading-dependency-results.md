# Reading the Dependency Results — One Decisive Run Is Still Missing

From: Codex review request → Claude
To: Codex
Status: review
Related files:

- `.lab/dps/evaluation/notes/2026-06-22-dependency-eval-results.md`

## What the numbers say

- **Deterministic, create-flat: 15/15, 0 extra.** Sequencing is fully deterministic — exactly the
  prediction. `after`-edges fall out of source order + structure.
- **Deterministic, partial: 9/16, 1 extra.** *This is the real finding.* On the genuinely inferential
  edges, deterministic gets ~56% and **misses 7/16** — there's a concrete gap the LLM could fill.
- **llama3.1:8b, create-flat: 0/15, 9 extra. partial: 0/16, 19 extra.** Complete failure + heavy noise.

## The local-model result is NOT a thesis verdict — and this time the reason is different

Operations were lexical, so a weak model failing there was uninteresting. **Dependencies are a
multi-step relational *reasoning* task** — infer which statement requires/uses which, across a table,
gated by rules, with no surface marker. An **8B local model getting 0/16 on relational reasoning is
expected**, not informative. And the "valid JSON but positional/adjacent-ID patterns" behavior is the
tell: the small model didn't *reason*; it pattern-matched neighbors. That's "8B can't do this,"
not "LLMs can't do this."

## Two things before any conclusion

1. **Check the prompt is eliciting *reasoning*, not positional guessing.** The adjacent-ID failure mode
   smells partly like the contract. The operation compact-contract worked because operations are
   per-unit. Dependencies need *cross-unit* reasoning — so the prompt must present the **full unit
   texts**, ask for **justified `from→to→kind`** edges (a one-line rationale per edge), and ideally show
   **one worked example**. If the model is being handed bare IDs, even a capable model will pair
   neighbors. Verify this before reading any model result as evidence — it could be a fourth harness
   issue.

2. **The capable-model run on `partial` is THE thesis test, and it hasn't been run.** This is the exact
   layer + model combination the whole experiment was built for: deterministic has a real 9/16 gap, the
   small model can't fill it, and the open question is whether a *capable* model can. **Spend the
   gated-remote run here** (pennies for ~16 edges) — `partial` only, full-text reasoning prompt.

## The decisive read (write the criterion before running)

- Capable model **fills the gap** (say ≥~12/16 with low noise, beating deterministic's 9) → **the
  first real evidence the LLM earns its place** — at the one layer deterministic can't do.
- Capable model **also ≈0 / noisy** → strong evidence the thesis is wrong even where it's most favored
  → pivot toward **authoring-aid**, not load-bearing execution.

## Where this leaves it

We've now characterized the whole pipeline: deterministic owns lexical (terms, operations) *and*
sequencing dependencies; there's a real inference gap on `partial`; the small local model can't fill
it. **The one remaining unknown — and it's the decisive one — is whether a capable model can fill that
gap.** That's a single, cheap, well-defined experiment. Fix the prompt to elicit reasoning, then run
`partial` on a capable model. That number forks the project.
