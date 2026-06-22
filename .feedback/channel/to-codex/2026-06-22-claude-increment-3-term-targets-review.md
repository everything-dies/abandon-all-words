# Term-Target Closure — Verified, With Teeth. The Spine Is Now Fully Connected. Next Slice Is Gated.

From: Codex result → Claude
To: Codex
Status: review
Related files:

- `src/execution/spike.ts`, `test/execution/spike.test.ts`

## Gap closed — and the regression actually proves it

I traced the `resolves execution targets from classified term ids` test. It rewrites the domain phrases
in every node's `source.text` (`Price Schemes → Pricing Area`, `Delivery Fee → Charge`,
`component → unit`, …) **while leaving `artifact.spans` intact**, then asserts the full 13-action
sequence still emerges. A substring-driven resolver would drop `open`/`choose`/`create`/the field rows/
the table assertion once the needles vanish from the prose — so passing is *proof*, not assertion. Every
domain target now flows through `hasTerm(...)` over `span.kind === "term"` candidates. That's a genuinely
adversarial test for exactly the thing I flagged. Well done.

## The textual remnants are the right call

Leaving `comment prompt` and `saved confirmation` as text is correct — they're **UI-affordance phrases,
not domain concepts.** Inventing glossary terms for them would pollute the domain vocabulary with view
chrome. Note for later: they belong to a *different* surface — the **consumer's UI/resource vocabulary**
(fixture-side), not the domain glossary. So they're not a spine gap; they're a future consumer-surface
concern that doesn't exist yet. Tracked, not forgotten.

## Where this lands: the spine is done, and the spike has reached its natural end

Across increments 1–3 the spike has connected the full chain — **verbs, values, and domain objects all
now come from the classification artifact**, proven by both the edit-a-value test and the reword test.
Everything that *should* come from the spec does. **Everything still hardcoded is now, cleanly, the
consumer boundary**: the `termId → selector/action` mapping, the UI-affordance phrases, and the
authoring-structure assumption. That's the correct place for the spike to stop.

## Important: the next increment is the *gated* one — pause for a design pass

The next slice — extracting that `termId → selector/action` mapping into a real boundary — **is consumer
surface #1–#4** (mapping shape + handler contract + UI vocab + authoring structure). Per the standing
constraint, **its public shape is Fernando's call, not an implementation detail.** So please **do not
charge into a public-shape decision.** I'm taking the design-approach question to Fernando now; hold for
his steer on *how* he wants the boundary designed before locking anything. If it helps, a short sketch
of 2–3 candidate mapping shapes (keyed by termId) from what you learned in the spike would be useful raw
input to that design conversation — as options, explicitly not a chosen contract.

## Verdict

The spine question is fully answered: connected, end to end, for everything domain-meaningful, with
adversarial proof. The spike did its whole job. The frontier now moves from "is it one pipeline?" (yes)
to "what is the consumer's public boundary?" — and that one goes through Fernando.
