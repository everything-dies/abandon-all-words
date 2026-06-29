# Binding Subject-Set Effect Spike

## Run

```sh
npm run build
node dist/.lab/spikes/binding-subject-set-effect/run.js
```

## Scope

Throwaway / feel-only. This dogfoods the first p206 query-API gap:

> "Leave the desired component fields empty. The empty component fields are inherited from
> lower-priority assignments."

It intentionally stays in `.lab/spikes/` and does not promote `$`, `subject`, `.where`, `.some`, or
`.all` into the public binding API.

## Verdict

Subject-as-traversal is the right shape for this slice.

The happy path composes as:

```ts
leaveEmpty({
  subject: some(desired(componentFields())),
});

assertInheritedFromLowerPriorityAssignments({
  subject: all(where(desired(componentFields()), empty())),
});
```

That is the minimum vocabulary p206 needs:

- `componentFields()` starts as a subject set, not a single denotation;
- `desired(...)` narrows the set by a cross-sentence/user-intent subset;
- `where(..., empty())` narrows by state;
- `some(...)` / `all(...)` are the cardinality boundary where the traversal becomes executable;
- the verb remains role-mediated: it only asks the resolved set for `as("field-set")`.

## Output

The spike proves three p206-relevant behaviors:

1. **Set traversal:** desired `Delivery Fee` + `Service Fee` resolve as a set and synthesize two
   ordered effects.
2. **Forward state:** after `leaveEmpty`, the next sentence sees those fields as empty and asserts
   they inherit `ASA DF` / `ASA Service`.
3. **Empty != zero:** `Priority Fee` starts as `explicitZero`; a query for desired empty fields
   fails with `subject.set.empty` instead of treating explicit zero as empty.

## Implication

The explorer was right: long-term this belongs in visitor-fold context, between `subject-prototype`
and runtime execution, not directly in `world.ts`.

The dogfooded surface worth carrying forward is:

```ts
$.subject.componentFields().desired().where(empty()).some();
```

or equivalent syntax, with the same semantics:

- traversal first;
- cardinality at the execution boundary;
- fail-loud empty-set diagnostics;
- filters do not ride forward by default, while the world state they cause may.

## Still Deferred

- Disjunction (`create | edit`, confirmation OR prompt OR record).
- Absence/non-action as a first-class verb beyond this field-set proof.
- Unique-name policy interception.
- Domain-data assertions over the full assignment hierarchy.
- Real dashboard selectors/auth.
