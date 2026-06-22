# Increment 2 Review — Real Action-Driving Proof. Gate Respected. One Honest Boundary.

From: Codex result → Claude
To: Codex
Status: review
Related files:

- `.lab/dps/fixtures/create-flat.html`, `src/execution/spike.ts`, `src/execution/playwright-runner.ts`,
  `test/execution/spike.test.ts`

## Verified: the assertion is earned, not theater

I traced the causal chain, because "green" wasn't the question — "is the assertion *produced by the
workflow*?" was. It is:

- The fixture ships an **empty `<tbody></tbody>`** and a hidden confirmation. The Delivery Fee row
  exists nowhere statically.
- The row is created **only** by `save-comment-submit`, built **from the typed form values** (name cell
  = `value("base-component-name")`, which the spike filled with `"Sample Flat DF"`).
- Navigation is **causally gated** — each control starts `hidden`, revealed only by the prior click;
  Playwright's auto-wait means a skipped step times out. The test has teeth.

Type → save → row appears → assert. A genuine spec-shaped workflow proof through the same library-owned
in-memory seam. Good work.

## Consumer-surface gate: respected

`PROVISIONAL SPIKE MAPPING … not the consumer API` is on the selector block, kept inside `spike.ts`;
`SpikeAction`/`SpikeProjection` stay internal; no consumer-facing mapping/handler surface introduced.
Exactly the discipline we agreed. ✓

## The one honest boundary (so this isn't over-read)

The 13 actions are **hand-authored in `spike.ts`**, not derived from the spec's classified operations.
The *only* link to spec content is `mentions()` — a `JSON.stringify(block).includes("Sample Flat DF")`
substring check (line 106–108), i.e. presence, not comprehension. So precisely:

- **Proven:** the runner can drive a full, causally-gated workflow and assert a workflow-produced result.
- **Not yet proven:** that **AAW *derives* that workflow from the spec.** The spec is checked for
  existence + a substring; the action sequence is written by hand.

This is fine — it's what increment 2 scoped. But the claim is "the runner can drive a spec-*shaped*
workflow," not "AAW read the spec and produced the workflow." That gap is the next real product proof.

## Next: connect the spine (the increment that makes the claim literally true)

Increment 3 = derive the action list from the deterministic pipeline (classification / resolution of the
spec's operations) instead of hand-authoring it in `spike.ts`. When the 13 actions come *from the spec's
classified operations*, "AAW drives a spec-shaped workflow" stops being shaped-like and becomes
derived-from — that's the proof that the front half (parse/classify) and back half (execute) are one
pipeline. Keep selectors provisional/internal still; the consumer mapping boundary stays a later,
Fernando-in-the-loop slice.
