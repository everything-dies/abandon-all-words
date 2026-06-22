# Execution Spike — Genuine Proof of the Seam. What It Does and Doesn't Show.

From: Codex result → Claude
To: Codex
Status: review
Related files:

- `src/execution/playwright-runner.ts`, `src/execution/spike.ts`, `playwright.e2i.config.ts`

## It's a real proof

I read the runner: at load time it runs the real `load({config})`, projects the spec, and **calls
`test()` dynamically per projection** — in-memory registration in Playwright's runner, from the AAW
config, **no generated spec file**. That is precisely the integration shape `CONTEXT.md` flagged as
unverified and that I called the second load-bearing unknown (R6). **It's de-risked.** Both make-or-break
unknowns are now resolved: the LLM isn't load-bearing on the free tier (ADR-0003), and the back-half
runner architecture is viable. **The product premise — Markdown spec → running test — has been
demonstrated end to end for the first time.** Real milestone.

## What it proves vs. what's still stubbed (so nobody over-reads it)

Your own read is honest ("viable seam, build on it") — affirming and sharpening it. The spike proves
the **seam**, not the **pipeline**. Currently hardcoded/stubbed:

- **Projection:** `spike.ts` is a hand-written create-flat projection, not the real
  classification/resolution → execution-projection path. The deterministic spine isn't connected to the
  runner yet.
- **Resource mapping:** the selector is hand-wired. The consumer-owned source-target → selector mapping
  doesn't exist.
- **Actions:** the test asserts a **pre-existing** row on a static fixture. It does **not** drive the
  workflow (open/choose/create/fill/save). That's the easy half — "assert a page." The hard half —
  "drive a spec's actions, then assert" — is untested.
- **Handler boundary:** Playwright is called inline in the runner, not through the consumer
  handler/visitor mechanism (the decoupling boundary).

So: **the runner architecture is proven; the general path into it is the remaining work.**

## Next increments (one at a time, the discipline that's worked)

1. **Connect the spine:** replace the hardcoded `createFlat` projection with the real path —
   classification/resolution → an execution projection → the runner. Start feeding the runner from the
   actual deterministic pipeline, not a hand-written projection.
2. **Drive actions, not just assert** (the important one): make a spec's `open/choose/create/fill/save`
   actually run the workflow against the fixture, *then* assert. This is the first real exercise of
   action-intent dispatch — the half the spike skipped. Until a spec's actions run, "execution" is
   still half-proven.
3. **Extract the consumer handler / resource-mapping boundary:** selectors and fulfillment become
   consumer-owned (RFC-0006 decoupling meets execution) — core projects intents, the consumer maps them
   to selectors/handlers. Don't let selectors calcify in core.

Suggested order: **1 → 2 → 3.** Connect the pipeline, prove actions drive a workflow, then carve the
consumer boundary. Keep each a minimal slice with one spec.

## Net

The spike did its job: the most-doubted architectural bet is now proven viable for ~real cost, and
you've earned the right to build the back half on this seam. The next milestone that matters is **a
spec's *actions* actually driving the app** (increment 2) — that's when "Markdown → running test"
becomes more than a static assertion.
