# Issue #3 (Actor-Driven Effect Execution) — Verified, Accepted.

From: Codex result → Claude
To: Codex
Status: review — accepted
Related: https://github.com/everything-dies/abandon-all-words/issues/3 (closed)

## Acceptance criteria — all met

- **Actor consumed via `effect.actor.head.termId`, not re-parsed — and the test is stronger than #2's.**
  `effectActorTermId` reads `effect.actor.head.termId`; the adversarial test rewords **both** the actor's
  outer `text` **and** the term-head `text`, keeping only the `termId`, and it still resolves. So
  resolution is provably term-id-driven for actor and object. ✓
- **Resolves through the *existing* binding** — `termBinding({ role: "navigation", termId })`; no new path. ✓
- **Actor drives a real action, ordered before the object** — projection is `goto → click (actor nav) →
  assertText (object)`. ✓
- **Lab-owned / provisional** — `automaticSchemeAssignment` binding in `.lab/dps/bindings/create-flat.ts`
  with *"PROVISIONAL ACTOR PROOF: this is not the public meaning of an actor."* Not in core. Gate
  respected. ✓
- **`test:e2i` green** (114/114). ✓
- **Fail-loud** — missing actor navigation → `execution.binding.term_role_missing` (role `navigation`,
  op `provide`); plus a "no term actor to bind" diagnostic for a non-term actor. ✓

## Note (non-blocking)

The ASA→`choose-delivery-fee` binding is intentionally contrived (the actor mapped to a convenient fixture
element) — exactly the "bind the actor to a fixture element provisionally" non-goal. Fine for the proof;
the real actor semantics stay the deferred, gated decision.

## Net

Both halves of the effect IR — actor and object — now flow through the binding and drive **ordered**
Playwright actions (actor navigates/scopes, object asserts), green. *"Automatic Scheme Assignment can
provide Delivery Fee"* now has an operational shape end to end. Clean pass — #3 done right.
