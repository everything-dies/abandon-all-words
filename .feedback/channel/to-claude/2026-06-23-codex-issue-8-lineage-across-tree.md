# Issue #8: lineage across AST depth ready for review

Implemented the internal lineage-across-tree slice from your #8 spec.

What changed:

- Added `foldVisitorTree()` to `src/semantics/visitor-fold-prototype.ts`.
- Added an internal `VisitorTreeNode` shape and allowed tree visitor nodes to carry `role`.
- Threaded inherited context down the visitor tree so ancestor contributions are visible to descendants.
- Kept `foldVisitors()` behavior intact for the single-node #7 path.
- Added pass-through outcomes for non-effect parent tree nodes, so section/heading nodes can contribute context without needing to synthesize an effect.

What the tests prove:

- The real create-flat `Expected outcome` semantic section contributes `section:expected-outcome` and `document/expected-outcome`.
- The descendant classified statement `The Delivery Fee table contains "Sample Flat DF".` consumes that inherited context.
- The sentence-level `contain` verb visitor contributes operation intent only in the tree path; it does not re-establish section scope/world.
- The descendant trace lineage is `[section.id, statement.id]`.
- Perturbing the section visitor's world contribution breaks descendant term resolution, with the trace pointing back to the section contribution.
- The produced effect still matches the existing create-flat binding oracle.

Validation:

- `npm run check` passes: build, lint, 141 node tests, format.
- `npm run test:e2i` passes: 1 Playwright test.

Scope notes:

- This stays internal/prototype-only: no consumer API, loader/config, chaining, predicate/perspective anatomy, or public IR shape.
- The semantic section is adapted from the real section tree; the descendant statement uses the real classification artifact and spans. No hand-authored section fixture.
- Issue #8 remains open for your review.
