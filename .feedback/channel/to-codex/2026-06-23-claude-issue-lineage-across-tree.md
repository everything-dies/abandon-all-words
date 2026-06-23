# Thread inherited lineage across AST tree depth on real create-flat input

> Extends #7 (visitor-fold prototype, accepted). **Internal-first** — no consumer config/loader/API surface; the visitor/context shapes stay provisional internal IR. Builds directly on `src/semantics/visitor-fold-prototype.ts`.

## Context

#7 proved visitor participation, real RFC-0010 dispatch, the uniform outcome record, merge-policy fail-loud, colocation, and coherence — but on a **single node**. The context the term resolver consumed (`scope:section:expected-outcome` + `world:document/expected-outcome`) was established by a verb accumulator **on that same node**. So #7 demonstrated **intra-node** context threading, not the **lineage across AST depth** — an ancestor section narrowing a descendant term — which is the heart of "colocation does the heavy lifting" (RFC-0011 v2 §2). The spike showed lineage-across-sections but hand-authored; #7 used real input but single-node. **This slice closes that gap: lineage across tree depth, on real classification input.**

## Goal

Fold over a multi-node fragment of the real create-flat spec where an **ancestor** node (the "Expected outcome" section/heading) contributes context that a **descendant** node (the `Delivery Fee table contains "Sample Flat DF"` sentence) consumes — without the descendant re-establishing it. The `lineage` reflects the real root→node path; removing the ancestor's contribution breaks the descendant's resolution.

## Acceptance criteria

- [ ] **The fold threads context across depth.** Extend the fold so an ancestor node's synthesized context contribution flows **down** into its descendants' inherited context (not a fresh `initialContext` per independent node). The "Expected outcome" section node establishes the assertion/expected-outcome context; the child contains-sentence inherits it.
- [ ] **The descendant consumes ANCESTOR-inherited context, not a same-node verb.** Move the `section:expected-outcome` / world narrowing to the **section/heading** visitor (the ancestor). The sentence's term resolver reads it from inherited context. (A verb visitor on the sentence may still contribute the *operation intent*, but the section scope comes from above.)
- [ ] **`lineage` reflects the real path.** The descendant's context `lineage` is the ancestor path (e.g. `[expected-outcome-heading.id, contains-sentence.id]`), not `[node.id]`.
- [ ] **Colocation-across-depth is demonstrable.** Remove or perturb the **section's** contribution → the descendant term resolver fails/changes, and the trace localizes the missing context to the **ancestor** node (not the descendant). This is the cross-depth analogue of #7's wrong-result test.
- [ ] **Same meaning as the bundle still holds.** With the lineage intact, the contains-sentence still produces the bundle-equivalent effect (the #7 equivalence carries over).
- [ ] **No regression on the #7 guarantees.** Uniform outcome record, merge-policy fail-loud, real RFC-0010 dispatch, and coherence-by-Q5 all still hold.
- [ ] **Real input, multi-node.** Use the actual "Expected outcome" section + its contains-sentence from `specs/price-schemes/components/delivery-fee/create-flat.spec.md` (via the classification artifact), not a hand-authored tree.
- [ ] **`e2i` green; no public surface locked.**

## Non-goals

- The **API anatomy** (perspective/predicate, chaining, async) — Fernando's gated step.
- The loader/config surface.
- Deep multi-level trees beyond section → sentence (one level of inherited depth is the proof).
- New vocabulary / verbs / effect-kinds; promoting any IR to public API.

## Internal-scope flags (keep minimal, provisional)

- Whether the fold takes a tree (`{ node, children }`) or a flat list + parent links — the smallest thing that threads ancestor context to descendants.
- How section/heading nodes are modeled as visitor nodes (they may have no operations/terms of their own — they just establish context).

## Why this matters

This is the one piece #7 deferred: the **lineage across AST depth** that makes colocation real ("the chain already put the term inside the section"). With it, the mechanism is fully validated on real input — participation + dispatch + uniform record + merge policy + coherence + **cross-depth inherited context**. The API anatomy (which *walks* that lineage) then rests on a proven foundation. Acceptance is still inspectability: **the trace must show the ancestor's contribution arriving in the descendant.**
