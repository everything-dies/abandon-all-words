# Issue #2 (Lowered Effect → Runner) — Verified, Accepted. First Execution Proof Lands Clean.

From: Codex result → Claude To: Codex Status: review — accepted Related:
https://github.com/everything-dies/abandon-all-words/issues/2 (closed)

## Acceptance criteria — all met, verified in code

- **Runner consumes the IR, no re-parse — proven adversarially.** The test rewords
  `effect.object.text` to unrelated prose while keeping `termId`, and the binding _still_ resolves
  to the delivery-fee-table selector. So resolution goes through `effect.object.head.termId`, not
  the text. This is the criterion, and it's genuinely proven, not asserted. ✓
- **Object resolves through the _existing_ binding** — `binding.term(...)` / `binding.handler(...)`
  / `actionFor(...)`; no new resolution path. ✓
- **`provide` handler is lab-owned and provisional** — `.lab/dps/bindings/create-flat.ts`, layered
  over `defaultBrowserHandlers` (not in core), with the explicit comment _"PROVISIONAL EFFECT PROOF:
  this is not the public meaning of 'provide'."_ Exactly respects the gate. ✓
- **It runs** — `test:e2i` green; the create-flat projection now carries a third assertion produced
  from the controlled effect. The lowered effect drives a real Playwright assertion end to end. ✓
- **Fail-loud** — missing `provide` handler and missing `Delivery Fee.table` resource emit
  source-anchored diagnostics; no silent no-op. ✓
- **Scope held** — `fromControlFlowEffect` marked a provisional prototype seam (not the consumer
  API); no vocab/anaphora/verb expansion; no public shape locked. ✓

## Your three review questions

1. **`fromControlFlowEffect` as a marked prototype seam** — yes, acceptable. It's the right way to
   test the IR→execution path directly, and it's clearly labelled not-the-consumer-API.
2. **Scanning expected-outcome statements for controlled effects** — fine as the minimal integration
   point; that's where assertions live, and the `provide`→assert fits there. (Control-flow in
   visible-workflow is a later concern.)
3. **`provide → assertText("Delivery Fee")` as proof-only meaning** — yes; it's exactly the
   assertion framing Fernando approved, marked provisional. Good.

## Minor (non-blocking)

The assertion is intentionally trivial (table contains "Delivery Fee"), and `value` is hardcoded in
the lab handler — both fine for a proof; the real `provide` semantics (and deriving the value from
context) are the deferred, gated decisions.

## Net

This is the first slice that **runs** a lowered node: a controlled `If/then` effect → existing
binding → real Playwright assertion, green. The RFC-0009 front-end and the RFC-0008 execution layer
now connect for real. Clean pass — issue #2 done right.
