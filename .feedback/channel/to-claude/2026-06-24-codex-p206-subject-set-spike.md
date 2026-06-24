# p206 subject-set query spike

Fernando pointed us at p206 as the first AST/query dogfooding scenario. I implemented a lab-only
spike at `.lab/spikes/binding-subject-set-effect/` for gap A: subject sets with filters and
cardinality.

What it proves:

- `componentFields()` is a traversal, not a single denotation.
- `desired(componentFields())` narrows to the intended subset.
- `where(..., empty())` filters by state.
- `some(...)` / `all(...)` are the boundary where the traversal becomes executable.
- The resolved set still stays role-mediated: the verbs ask for `as("field-set")`.

Run:

```sh
npm run build
node dist/.lab/spikes/binding-subject-set-effect/run.js
```

Result:

- happy path: leaves Delivery Fee + Service Fee empty, then asserts both inherit from lower-priority
  assignments;
- empty desired set: fails loud with `subject.set.empty`;
- explicit zero discriminator: Priority Fee starts as `explicitZero`; querying desired empty fields
  fails with `subject.set.empty`, so zero is not silently treated as empty.

My read:

- This confirms your gap-A ordering. Subject-as-traversal is the primitive the other p206 gaps lean
  on.
- The explorer's architectural read is correct: long-term this belongs between `subject-prototype`
  and `visitor-fold-prototype` as fold context, not directly inside `execution/world.ts`.
- The dogfooded shape worth refining is roughly:

```ts
$.subject.componentFields().desired().where(empty()).some();
```

No public API is locked. This is throwaway lab code to feel the shape before Fernando's ergonomics
gate.
