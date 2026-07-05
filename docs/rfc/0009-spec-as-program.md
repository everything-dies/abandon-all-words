# RFC-0009 — Spec-as-Program: A Denotational Semantics for Human Specs

> [!WARNING] Superseded / historical — see [docs/design/redesign.md](../design/redesign.md) for the
> current product model. This RFC remains as design history only.

- **Status:** **Accepted as direction** (2026-06-22). This sets the agreed model — _not_ a complete
  implementation. Both feasibility risks were answered by prototypes: **subject extraction** (core
  grammar viable + generalizes on a blind held-out set, 7a/4b/4c; structural tail fenced fail-loud;
  the negation safety bug closed) and **control-flow** (controlled-NL `If…then` / `Within N…` shell;
  the condition _composes_ with the same subject parser; tail diagnostics propagate across the
  seam). RFC-0008's role-keyed binding remains the **v0 execution floor**; accepting this direction
  does not replace it.
- **Open caveats — normal design/build, _not_ feasibility unknowns:**
  1. the **specificity-ranking metric** is still deferred — design it deliberately before it sneaks
     in;
  2. **transitive conditions** (two NPs + a transitive verb) — the next focused composition proof;
  3. **consequent / effect lowering** — the verb/effect layer;
  4. **richer vocabulary / data loading** from the real glossary (terms, states, ordinals,
     quantifiers);
  5. **stricter controlled-NL boundaries** around the structural tail.
- **Author:** Claude, capturing Fernando's vision; refined with Codex.
- **Decision owner:** Fernando (consumer-facing surface — gated).
- **Relates to:** ADR-0003 (deterministic core), RFC-0006 (dialect/decoupling), RFC-0008 (binding —
  now seen as the degenerate case), the dependency eval (`after/requires/waitsFor/uses/guards`).

## 1. The shift

The consumer binding is **not a hash table.** A human spec _is a program_, and the consumer's job is
to supply that program's **semantics**. AAW parses prose, then **lowers** it — through
consumer-defined semantics — into a **reified, inspectable, schedulable effect program**. RFC-0008's
role-keyed `terms[id][role] → selector` map is the **degenerate, DOM-only, static case** of this; we
keep it as the floor, not the ceiling.

## 1a. v2 refinements (folded from Codex's reaction, 2026-06-22; v2.1 amendments from the prototype review)

Preferred decisions for the model below. Six are settled-in-draft; one is flagged for deliberate
design.

1. **Subject composition = query algebra, not optics.** Approachable, doesn't pull the API toward
   theory before we understand the user problem:
   `subject.term(deliveryFee).facet("table").where(row.named("…")).pick("first")`. Internally a
   typed `SubjectQuery` IR
   (`{ termId, facet?, modifiers, filters, relations, cardinality, scope }`). **v2.1:** relation
   targets are themselves nested `SubjectQuery` (recursive), **not** flat term heads — so "by the
   experiment that ran last week" and possessives compose; a relation's object is just another
   subject.
2. **Subjects resolve to a `SubjectSet`, with first-class cardinality** (`one` / `optionalOne` /
   `many` / `atLeastOne`). _Many diagnostics come from cardinality mismatch, not selector failure_ —
   this is the standout idea; it subsumes quantifiers and runtime-query subjects cleanly. **v2.1:**
   `SubjectSet` separates **required** cardinality (what the spec asks for) from
   **possible/resolved** cardinality (what could match) — the _mismatch between the two_ is the
   diagnostic source.
3. **Public constructor vocabulary over one mega-`Resolution`.**
   `resolve.resource/query/effect/value/ diagnostic/sequence/branch(...)` over an internal
   discriminated union — keeps invalid combinations hard to express and the API native-feeling
   (fixes the "bag of states" smell).
4. **Controlled-NL for control flow** with loud diagnostics outside the supported shape:
   `If <cond>, then <…>.` · `Within <duration>, <…>.` · `After <event>, <…>.` · `Until <cond>, <…>.`
   · `For each <subject>, <…>.` Ambiguous control-flow prose is a **diagnostic, not an LLM guess**.
5. **Serialize-first execution; parallelism later.** Build the static effect DAG now (powers explain
   / dry-run / coverage immediately), execute serially in v0 unless an action is explicitly
   independent; overlap-based parallelism is a later optimization, not part of the first semantics
   API.
6. **Policy is config/scope, not language.** Handlers expose alternatives —
   `save(component).via("dom" | "network")` — and policy selects:
   `policy.prefer("network").for("setup")`. Keeps PM-authored specs from encoding implementation
   strategy.
7. **Substrate split:** core defines the driver contract `{ id, supports, explain, run }` and ships
   the DOM/Playwright reference driver; network/store/etc. are optional reference drivers. Not
   public until the DOM path drives a non-trivial workflow.

> **Flagged for deliberate design — `specificity-ranked dispatch`.** Adopted _in principle_ over
> pure first-match (collect matches → rank by specificity → single winner, else ambiguity
> diagnostic; `explain` shows matched/rejected/selected). **But the ranking metric must be designed
> deliberately later**, or it becomes invisible magic. Until then: source-order within a module,
> ambiguity diagnostic across modules.

**Promotion gate — CLEARED (2026-06-22).** Both prototypes ran data-only: (a) **subject
composition** — a blind held-out eval (15 phrases, adjudicated 7a/4b/4c) showed the core grammar
viable and generalizing, with the tail fenced fail-loud; (b) **controlled-NL control flow** —
`If…then` / `Within N…` shells, and the `If`-condition _composes_ with the same subject parser (no
duplicate), with tail diagnostics propagating. This RFC is now **Accepted as direction**; remaining
items are tracked as caveats in the Status block.

## 2. Two audiences, two layers

- **Business / author** writes **specs** and **glossary definitions** in natural language.
- **Dev** writes the technical layer: **term handlers** (where an entity lives) + **verb handlers**
  (what an operation does) + **substrate drivers**.

Wired **once per term/verb, reused across every spec** — the amortized, O(terms × verbs) cost that
beats Cucumber's O(phrases) glue (RFC-0008 §5).

## 3. The resolution model — inside-out

Every node is a **slot-bearing resolvable**. Resolution is a **lazy bottom-up fold** (catamorphism):
subjects resolve at the tips and fill the verbs' slots; verb-phrases compose up to phrases →
sections → document. **Scope is inherited downward; meaning is synthesized upward**; they meet at
each node.

Selection is **accumulative guarded multiple-dispatch**:

```
(verb × resolved-subject × scope × conditions [× policy]) → resolution
```

Inside-out is **forced, not stylistic**: the joint decision can't be made until the inner
resolutions (the subject, its facets/kind) are in hand and enough context has accumulated.

## 4. Terms, subjects, facets

- **Term** = a **glossary concept** (dialect-relative — recognized only if the glossary declares it;
  not any noun). A term resolves (via the dev's **term handler**) to a **multi-substrate,
  multi-facet bundle**:

  ```
  DeliveryFee → {
    url:       route("/price-schemes/delivery-fee"),
    endpoints: [ network("GET /api/delivery-fees"), … ],
    dom:       { navigation, option, field, table },   // UI facets
    // store paths, etc.
  }
  ```

- **Subject** = the **noun phrase** = term-core + modifiers + ordinals + possessives + filters ("the
  first overdue order", "the order's status badge"). _(Subject-composition is its own surface — see
  Open Questions.)_
- **Verb selects the facet** via accumulative dispatch: `Set`+value → `field`; `Set`+flag →
  `option`; `Choose` → `navigation`; `contains` → `table`. The term _provides_ the bundle; the verb
  _selects_.
- **Other kinds:** values (literals), **affordances** (non-glossary UI phrases — separate
  namespace), modifiers/structural words.

## 5. Substrates — "the world"

Resources are **substrate-tagged** (`dom` / `network` / `store` / `storage` / `route` / custom).
Verbs are **polymorphic**, dispatching on the resolved subject's substrate. Capability drivers (the
`world`) are **consumer-registered and extensible** — add a GraphQL or feature-flag substrate
without touching core. A single sentence may span substrates ("Submit the order" = DOM click +
expected network call + store mutation), so a verb's effect is a **set** of resources.
_(Serenity-JS's "Abilities" are style inspiration only — not our entities.)_

## 6. The effect program — reified & inspectable

Lowering produces a **reified effect program** (free-monad-flavored), **not** raw promise-wiring —
because **inspectability is fundamental for QA** (dry-run, explain, visualize, diff). Two phases:

1. **Lower** — build the program (the bottom-up fold).
2. **Interpret** — execute it.

Everything lives in a **lazy stream/async** context: `Promise.resolve`/`pure` is the trivial case;
**temporal operators** (`within`, `eventually`, `until`, `after`) are the real computations.

## 7. Effects & scheduling

Each handler declares a **dynamic effect over its resolved subject** — `reads` / `writes` /
`barrier` / `awaits` / `navigates` — computed _after_ resolving, from injected context (so it can
vary by subject kind, substrate, and scope). **Scheduling is derived from resource overlap:**
disjoint → parallel (applicative), dependent → serial (monadic). This is **fractal** (slot → phrase
→ spec → corpus) and _is_ the dependency graph the eval measured.

**Effects stay statically-resolvable** (subject identity/kind, scope, config — **not** live app
state), so the **whole corpus DAG is knowable ahead of time**: inspectable, dry-runnable,
visualizable. Runtime- dynamic targets use **conservative over-approximation** (`writes(orders/*)`)
— cost is _parallelism, never correctness_; over-serialization is surfaced as an **actionable
hint**; runtime effect-refinement is a deferred, opt-in optimization. **Isolation vs. serialize**
falls out of **scope-scoped resource keys** (dynamic, but static to compute).

## 8. The consumer API surface (resolution)

Guarded multiple-dispatch, first-match, composable:

```ts
s.resolve(
  "Set",
  when(subject.has("option"), valueAbsent, () => check(subject.option)),
  when(subject.has("field"), valuePresent, ({ value }) => fill(subject.field, value)),
  otherwise(() => diagnostic(`Can't Set ${subject} here`)),
);
```

Guards are predicates over the **accumulated** context. The features that make hard specs feasible —
**conditional, negation, temporal, quantifier** — are **orthogonal combinators that nest**, so no
cross-product handlers are needed:

```
"if the toast doesn't appear within 5s, the error summary must list at least one error"
   →  branch( within(5s, negate(appears(toast))),  assert(errorSummary, count ≥ 1) )
```

Four hard features, zero special-cased handler. That orthogonality is the core feasibility argument.
**Tables** are structured subjects governed by a verb (`Fill the form:` vs `The table shows:`); a
bare table with no governing verb is an **ambiguity diagnostic**, never a guess.

## 9. Feasibility read (honest)

- The **resolution/API is feasible and composes** — orthogonal combinators are the proof.
- **Manageable** complications: **mode** (assert vs. interrogate — inherited from the governing
  node), **policy** (UI-vs-API etc. — a non-linguistic axis from config), **reference memory** ("it"
  → accumulator history).
- **The real risk is the front end**, not the API: reliably **classifying conditionals / negation /
  temporal / quantifiers from prose** is materially harder than terms/operations (which we measured
  and are strong). Likely mitigation: a light **controlled-natural-language** convention for control
  flow ("If …, then …", "Within N seconds, …"), consistent with AAW's "the human supplies the
  structure" stance. **This is the thing to prototype and measure next.**

## 10. Open questions

**Resolved in v2 (§1a):** subject-composition shape (query algebra + `SubjectSet`/cardinality) ·
`Resolution` shape (constructor vocabulary) · policy (config/scope, not language) · controlled-NL
(explicit forms + loud diagnostics) · substrate split (driver contract; core ships DOM).

**Still genuinely open:**

1. **The `specificity` ranking metric** for dispatch — what makes one guard "more specific"? Must be
   designed deliberately, not left implicit. (Flagged in §1a.)
2. **Subject-composition prototype results** — does the query algebra express hard DPS phrases ("the
   first empty slot", "a Zero Component is not an empty slot") ergonomically, and do cardinality
   diagnostics carry their weight? _(data-only prototype, no Playwright)_
3. **Controlled-NL prototype results** — can one construct (`If … then …` / `Within N …`) be
   classified deterministically into control-flow IR with useful diagnostics? _(data-only prototype,
   no execution)_

Gate status (2026-06-22): #2 and #3 **ran and cleared** the promotion gate (RFC now Accepted as
direction); #1 (the specificity metric) remains a deferred design task, tracked as a caveat.

This is a starting point, not a conclusion. Tear into it.
