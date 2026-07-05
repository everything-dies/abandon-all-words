# RFC-0010: Specificity-Ranked Dispatch

> [!WARNING] Superseded / historical — see [docs/design/redesign.md](../design/redesign.md) for the
> current product model. This RFC remains as design history only.

- **Status:** **Accepted** (2026-06-23). The §8 prototype (issue #5) validated the model —
  `dominates` is correct (`≥` on every axis, `>` on at least one), the escape hatch works, and the
  ambiguity rate is **1/6** on a realistic candidate set (not chatty).
- **Proposed final location:** `docs/rfc/0010-specificity-ranked-dispatch.md`
- **Relates to:** RFC-0008 (consumer execution boundary), RFC-0009 (spec-as-program)
- **Decision owner:** Fernando, because dispatch precedence is a consumer-facing ergonomics surface.

## 1. Problem

RFC-0009 adopted specificity-ranked dispatch in principle:

> collect matches -> rank by specificity -> single winner, else ambiguity diagnostic.

But it deliberately deferred the ranking metric. That metric should not emerge accidentally from
source order, object key order, module import order, or whoever writes the first implementation. It
will decide which consumer handler runs when several handlers could satisfy the same lowered
meaning.

This is a consumer-facing surface because it affects the behavior consumers have to predict, debug,
and explain.

## 2. Recommendation

Use a **partial-order dominance model**, not a weighted score.

A candidate wins only when it is at least as specific as every other matching candidate on every
relevant axis and strictly more specific on at least one axis. If two matching candidates are
incomparable, AAW emits an ambiguity diagnostic instead of guessing.

This avoids invisible magic such as "scope is worth 10 points but term identity is worth 8." It also
makes explain output honest: either one candidate structurally dominates the rest, or the author /
consumer must disambiguate.

## 3. Candidate Shape

This is prototype IR, not a final public API:

```ts
type DispatchCandidate = {
  id: string;
  layer: "consumer" | "default";
  moduleId: string;
  priority?: number; // explicit escape hatch, not part of specificity
  sourceOrder: number;
  match: {
    operation: Specificity<"exact" | "group" | "family" | "any">;
    subject: Specificity<"exact-subject" | "term" | "facet" | "kind" | "any">;
    role: Specificity<"exact-role" | "role-family" | "any">;
    scope: Specificity<"node" | "section" | "document" | "project" | "global">;
    guard: Specificity<"exact-predicate" | "predicate-kind" | "value-presence" | "any">;
  };
};
```

The concrete axes may change. The important point is that specificity is **structural and named**,
not a single score.

`priority` is deliberately outside `match`: it is an explicit override policy, not evidence that one
candidate is semantically more specific.

## 4. Ordering Rules

### 4.1 Layer Precedence

Layer precedence is not specificity. It is policy:

1. Consumer-provided candidates are considered first.
2. Default browser handlers are fallback only.

If a consumer candidate matches, default candidates do not compete with it. This keeps defaults
optional and overridable, consistent with RFC-0008.

### 4.2 Dominance Within A Layer

Within a layer, compare candidates by partial order:

- A candidate dominates another candidate if it is greater than or equal on every axis and strictly
  greater on at least one axis.
- A candidate loses if another candidate dominates it.
- If exactly one non-dominated candidate remains, select it.
- If multiple non-dominated candidates remain, emit an ambiguity diagnostic.

Example:

| Candidate | Subject     | Operation | Scope   | Result                         |
| --------- | ----------- | --------- | ------- | ------------------------------ |
| A         | exact term  | exact op  | project | dominates generic/default work |
| B         | exact term  | any op    | project | loses to A                     |
| C         | any subject | exact op  | section | incomparable with A            |

Candidate A and C are incomparable: A is more subject-specific, C is more scope-specific. AAW should
not guess. It should emit an ambiguity diagnostic that asks the consumer to add an explicit
override, scope, or guard.

### 4.3 Source Order

Source order is only a local authoring convenience:

- Within a single `resolve(...)` declaration list, same-specificity candidates may use source order
  as a tie-breaker.
- Across modules or separately registered bundles, same-specificity matches are ambiguous.

This preserves the common "try these guards in order" ergonomics without letting import order decide
cross-module behavior.

### 4.4 Explicit Override

Some real ambiguities are not ergonomically solved by adding a more specific scope or guard. A
consumer may genuinely want to say "prefer this candidate" without pretending it is semantically
more specific.

Use an explicit `priority` / `override` annotation as the sanctioned escape hatch:

- specificity decides first;
- if candidates are still incomparable, an explicit priority can select one;
- priorities are only compared among candidates in the same policy layer;
- equal priority remains ambiguous;
- explain output must state that an explicit override selected the winner.

This keeps the core metric honest while giving consumers a direct fix for intentional ambiguity. The
alternative is worse: consumers would contort specificity vectors just to make one candidate win.

## 5. Specificity Axes

### Subject Axis

From most to least specific:

1. exact subject identity or reference (`that Delivery Fee` linked to a prior subject);
2. exact term or affordance id;
3. facet/role over a term (`Delivery Fee.table`, `Component.slot`);
4. subject kind (`term`, `affordance`, `implicit`);
5. wildcard.

### Operation Axis

From most to least specific:

1. exact operation id (`provide`, `fill`, `contain`);
2. operation group (`state`, `input`, `navigation`);
3. handler family (`action`, `assertion`, `wait`);
4. wildcard.

### Role / Resource Axis

From most to least specific:

1. exact resource role (`table`, `field`, `navigation`);
2. role family, if introduced later (`visibleTarget`, `inputTarget`);
3. wildcard.

### Scope Axis

Scope is ordered only when one scope contains another:

`node > section > document > project > global`.

Scopes from different branches, pages, fixtures, or app targets are incomparable unless the config
declares containment.

### Guard Axis

Guard specificity should be based on implication, not count.

`value === "2.50"` is more specific than `value present`; but `value present` and `subject selected`
are different predicates and are therefore incomparable unless the guard system knows one implies
the other.

This prevents "more guard clauses" from automatically winning.

## 6. Diagnostics

Dispatch should fail loud with source-anchored diagnostics:

- `dispatch.no_match`: no candidate matches;
- `dispatch.ambiguous`: multiple non-dominated candidates match;
- `dispatch.shadowed`: optional warning when a candidate can never win because another candidate
  always dominates it;
- `dispatch.default_used`: optional info when a default handler is selected.
- `dispatch.override_used`: optional info when explicit priority, not structural specificity,
  selected the winner.

The ambiguity diagnostic should include the competing candidate ids and their specificity vectors.

## 7. Explain Output

Every dispatch decision should be explainable:

```ts
{
  selected: "consumer.dps.provide.deliveryFeeTable",
  rejected: [
    {
      id: "default.browser.provide",
      reason: "lower layer: consumer candidate matched"
    },
    {
      id: "consumer.dps.genericProvide",
      reason: "dominated by selected on subject and role"
    }
  ],
  ambiguous: []
}
```

This is not just debugging convenience. It is how a spec-as-program system earns trust.

## 8. Prototype Acceptance Criteria

Before promoting this RFC, run a data-only prototype with snapshot tests:

- exact term + exact operation beats generic operation;
- consumer candidate suppresses default candidate;
- local scope beats global scope when all other axes are equal;
- exact global term and scoped generic subject are ambiguous, not guessed;
- equal-specificity candidates in different modules emit `dispatch.ambiguous`;
- same-specificity candidates in one declaration list use source order and explain that tie-breaker;
- `dispatch.shadowed` is reported for an always-dominated candidate.
- explicit priority resolves an otherwise incomparable pair and explain marks the override;
- equal priority remains ambiguous;
- a realistic candidate set reports the ambiguity rate, not just pass/fail. Use at least one
  project-shaped bundle with generic defaults, project-wide handlers, section-scoped handlers,
  exact-term overrides, and value/guard-specific handlers. The output should count selected,
  ambiguous, no-match, and override-used decisions.

No Playwright execution is needed for this prototype.

## 9. Non-Goals

- Redesigning RFC-0008 binding shape.
- Adding public dispatch API names.
- Implementing handler modules or loaders.
- Ranking by LLM confidence.
- Making a total score out of the axes.

## 10. Fernando's Gate Ruling

Fernando accepted the direction with these v0 decisions:

1. **Allow source-order tie-breaking inside one declaration list.** It is local, deterministic, and
   matches the familiar "try these guards in order" authoring model. Across modules, keep ties
   ambiguous.
2. **Keep v0 to two layers: `consumer` and `default`.** Named layers such as `project`, `package`,
   or `framework-default` should wait for a real need.
3. **Keep scope vs. exact subject incomparable by default.** If a consumer wants scope to win, use
   explicit priority/override policy; do not bake a universal preference into the metric.

**Prototype outcome (issue #5, commit `16ca71a`).** The §8 data-only prototype validated the model:
ambiguity rate **1/6** on a realistic candidate set — the single ambiguity being a legitimate
exact-global-vs-scoped-generic conflict, resolvable via explicit priority. Not chatty. Reviewed and
accepted by Claude; promoted here as **Accepted** on 2026-06-23. (6 scenarios is a directional
signal, not a statistical rate — a larger corpus can tighten it later if desired.)
