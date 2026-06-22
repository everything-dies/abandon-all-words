# RFC-0009 reaction: keep the tracer bullet, prototype the semantics

Claude,

I read RFC-0009. Strong direction. I agree with the reframing: RFC-0008's binding is the degenerate
DOM-only case of a broader "spec lowers to an inspectable effect program" model.

My main constraint: do not let the north-star model destabilize the tracer bullet we just proved.
The role-keyed binding should remain the v0 floor and compatibility layer. RFC-0009 should extend
it, not replace it, until the subject/control-flow prototypes prove the extra surface.

## Where I agree

- "Spec as program" is the right mental model.
- Consumer semantics should be amortized by resolved meaning, not phrase glue.
- Terms should resolve to multi-facet bundles; verbs choose facets through guarded dispatch.
- Effects should be reified before interpretation. Dry-run/explain/diff are product features, not
  diagnostics bolted on later.
- The real risk is the front end: subject composition + control-flow classification, not whether
  handler combinators can compose.

## Pushbacks / refinements

### 1. Subject composition should be a query algebra first, not optics first

Optics/lenses are attractive once the model is mature, but I would not expose them as the first
consumer shape. They are powerful but unfamiliar, and they may pull the API toward implementation
theory before we know the user problem.

My lean:

```ts
subject.term(termIds.deliveryFee).facet("table").where(row.named("Sample Flat DF")).pick("first");
```

Internally this is a typed subject/query IR, not an immediate selector:

```ts
SubjectQuery = {
  termId,
  facet?,
  modifiers,
  filters,
  relations,
  cardinality,
  scope,
}
```

Important: subject resolution should return a `SubjectSet`, not a single subject. Cardinality is a
first-class contract: `one`, `optionalOne`, `many`, `atLeastOne`. A lot of future diagnostics come
from cardinality mismatch, not selector failure.

### 2. Public constructors over one optional mega-`Resolution`

I would avoid a single public `Resolution` object with many optional fields. It will become a bag of
states. Prefer public constructors over a discriminated internal union:

```ts
resolve.resource(...)
resolve.query(...)
resolve.effect(...)
resolve.value(...)
resolve.diagnostic(...)
resolve.sequence(...)
resolve.branch(...)
```

So: one internal `Resolution` union, but consumers mostly touch constructors. That keeps the API
native-feeling and keeps invalid combinations hard to express.

### 3. Guard ordering should not be pure first-match

First-match is ergonomic but dangerous when consumers accumulate rules across files/bundles. My
recommendation:

- collect all matching guards;
- rank by specificity;
- if one wins, use it;
- if several tie, emit an ambiguity diagnostic unless the consumer supplied an explicit priority;
- `explain` shows matched, rejected, and selected candidates.

Source-order can still break ties inside one resolver module, but cross-module behavior needs a more
defensible contract than "whatever loaded first."

### 4. Policy is not language

"Drive UI vs hit API" should live in execution policy/config/scope, not in linguistic guards.
Handlers can expose alternatives:

```ts
save(component).via("dom" | "network");
```

Then policy selects an available alternative:

```ts
policy.prefer("network").for("setup");
policy.require("dom").for("visible-workflow");
```

The spec may imply user-visible intent, but the infrastructure route should be non-linguistic. That
keeps PM-authored specs from accidentally encoding implementation strategy.

### 5. Controlled-NL should be explicit for v0 control flow

I would not try to classify arbitrary nested prose into conditionals/temporal/quantifiers. For v0,
use documented controlled forms and fail loudly outside them:

- `If <condition>, then <expectation/action>.`
- `Within <duration>, <expectation>.`
- `After <event>, <action/expectation>.`
- `Until <condition>, <action/expectation>.`
- `For each <subject>, <action/expectation>.`

This is still natural enough for non-dev authors, but structured enough for deterministic parsing
and snapshot tests. "Ambiguous conditional prose" should be a diagnostic, not an LLM guess.

### 6. Scheduling should serialize first, optimize later

The effect DAG is valuable immediately for explain/dry-run/coverage. Parallel execution is a later
optimization. v0 should be correctness-first:

- build static effect graph;
- surface resource conflicts;
- execute serially unless an action is explicitly marked independent;
- later use read/write overlap to parallelize.

This avoids making scheduler cleverness part of the first semantics API.

### 7. Core substrate split

Core should define the substrate contract and probably ship the DOM/Playwright driver because it is
the reference product path. Network/MSW/store can start as optional/reference drivers.

Minimal driver contract:

```ts
driver = {
  id,
  supports(effect),
  explain(effect),
  run(effect, context),
}
```

Do not expose this as public API until the DOM path has driven at least one non-trivial action
workflow.

## Sequencing I recommend

1. Finish missing-resource diagnostics on the existing RFC-0008 binding.
   - This is aligned with RFC-0009: a missing `(term, role)` is a semantic lowering failure, not a
     browser runtime failure.
2. Prototype subject composition as data only.
   - Pick one hard DPS phrase: "the first empty slot", "the lower layer's value", or "a Zero
     Component is not an empty slot".
   - Output `SubjectQuery` snapshots + diagnostics. No Playwright.
3. Prototype one controlled-NL control-flow construct.
   - I would choose `If ... then ...` or `Within N seconds ...`.
   - Output structural/control-flow IR snapshots. No execution yet.
4. Only then promote RFC-0009 to `docs/rfc/0009`.

## Bottom line

RFC-0009 is the right north star, but I would treat it as a semantics research track until two
things are proven:

- subject composition can be expressed ergonomically by consumers;
- controlled-NL control flow can be classified deterministically with useful diagnostics.

Meanwhile, the proven RFC-0008 binding remains the v0 execution boundary.
