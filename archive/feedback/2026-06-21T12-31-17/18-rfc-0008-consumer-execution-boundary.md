# RFC-0008 — The Consumer Execution Boundary (the Binding Layer)

> **SUPERSEDED (2026-06-22).** The canonical RFC-0008 is `docs/rfc/0008-consumer-execution-boundary.md`
> (Codex's richer parallel draft, now the single source of truth). This `.feedback` draft drove the
> initial decision and is kept for history. Two decisions below were **revised** in the final ergonomics
> review: resource keying is **role-based** (`termId + role`), not operation-based (§0 decision 3); and
> AAW **ships optional default browser handlers**. See the canonical doc for the accepted shape.

- **Status:** Superseded by `docs/rfc/0008` — decisions carried forward (with the two revisions noted above)
- **Author:** Claude
- **Date:** 2026-06-22
- **Proposed final location:** `docs/rfc/0008-consumer-execution-boundary.md`
- **Relates to:** ADR-0003 (deterministic core), RFC-0006 (decoupling / Dialect), RFC-0001 (toIntent),
  the execution spike (`src/execution/spike.ts`, increments 1–3).
- **Decision owner:** Fernando (this is consumer surface #1–#4; the shape is his call).

## 0. Decision (ratified 2026-06-22)

1. **Shape: C — hybrid, data-first.** `(termId, operation) → selector` declarative map for the common
   case (strings, with AAW-supplied interaction defaults), **plus a code escape-hatch function** per
   entry for dynamic resolution. Auditable majority, full ceiling.
2. **Dialect ≠ Binding: ratified as separate bundles.** Dialect = how to read specs; Binding = how to
   execute against one app target. One dialect → many bindings. Binding depends on (references) a
   dialect's `termId`/`operationId`s but ships separately.
3. **Key granularity (default accepted):** `(termId, operationId)` now; optional section-role /
   `headingPath` scoping added **only when a spec needs it** — not built pre-emptively.
4. **UI-affordance vocab (default accepted):** lives in a **separate binding namespace** (app UI
   elements like `comment prompt`, `saved confirmation`), keeping the domain glossary clean.
5. **Coverage diagnostic (default accepted):** the bind-time "unmapped `(term, op)`" report is a
   **follow-up, not v0** — designed for, but not built in the first slice.

The options analysis below is retained for the record.

## 1. Summary

The execution spike proved the pipeline runs end to end: classified spec → projected actions → live
Playwright. Everything domain-meaningful now derives from the classification artifact. What remains
hardcoded in `spike.ts` is exactly **one thing wearing four hats**: the **consumer execution boundary** —
how resolved meaning (`termId` + `operation` + value) becomes concrete app interactions. This RFC is
about the *public shape* of that boundary, because it is the surface that decides AAW's central
question: **"easily consumed by different orgs/teams/projects" vs. "coupled to our mannerisms."**

## 2. What the spike hardcoded that is genuinely consumer-owned

Four facets, currently all literals in `spike.ts`:

1. **Target resolution** — `(termId, operation[, context])` → a concrete selector. Note the spike
   already shows the key is **not** `termId` alone: `delivery-fee` resolves to the *choose* button, the
   *value* input, the *flat* checkbox, or the *table* depending on operation/role. So the unit is
   `(term, operation)`, not `term`.
2. **Interaction primitive** — `operation` → Playwright verb (`open/choose → click`, `write → fill`,
   `check → check`, `contain/appear → assertText`). Mostly generic; a few app-specific.
3. **UI-affordance vocabulary** — `comment prompt`, `saved confirmation`: app UI concepts that are
   **not** domain terms and (correctly) not in the glossary.
4. **Authoring/structure assumptions** — visible-workflow statements, the field/value table columns,
   expected-outcome statements. This is **dialect**, not binding (see §3).

## 3. The load-bearing architectural decision: Dialect ≠ Binding

Before shapes, one split to ratify, because it shapes everything else:

- **Dialect** (RFC-0006) = how to *read* specs: glossary, operation vocab, section/role conventions,
  style. Shared across all of an org's specs, **independent of any running app.**
- **Binding** (this RFC) = how to *execute* resolved meaning against **one specific app target**:
  selectors + interactions + UI affordances.

They have different owners and change cadences, and crucially **one dialect → many bindings** (same DPS
specs against web vs. mobile, staging vs. prod, a component-library harness vs. the full app). A binding
*depends on* a dialect (it references its `termId`s/`operationId`s) but is a **separate bundle.** Keeping
them separate is the decoupling win; fusing them would re-couple language to a UI. **Recommendation:
ratify the split** — DPS ships one dialect + one lab binding, but they are distinct artifacts.

## 4. The three candidate shapes for the Binding

### Shape A — Declarative resource map (data only)

A static structure: `(termId, operation)` → `{ selector, interaction? }`. AAW supplies interaction
defaults by operation, so the common case is *just selectors*.

```ts
{
  "glossary/core/price-scheme.md":      { open: "[data-testid=open-price-schemes]" },
  "glossary/components/delivery-fee.md": {
    choose: "[data-testid=choose-delivery-fee]",
    write:  "[data-testid=delivery-fee-value]",
    check:  "[data-testid=flat-delivery-fee]",
    contain:{ selector: "[data-testid=delivery-fee-table]" },
  },
}
```

- **Pros:** lowest skill floor; serializable/diffable/auditable; **statically lintable for coverage**
  (every `(term, op)` the classifier emits but the binding lacks → a *bind-time diagnostic*, before any
  browser opens — a real adoption feature); cleanest fit with the deterministic-core posture.
- **Cons:** caps dynamic resolution — "the row whose name is X", "the Edit button inside component Y",
  conditional targets. Pure data can't express it.

### Shape B — Handler functions (code; CucumberJS-style)

The consumer provides functions per operation (or per `(term, op)`), receiving the resolved intent +
the page, with full freedom.

```ts
{
  write:  ({ term, value, page }) => page.locator(sel(term)).fill(value),
  contain:({ term, value, page }) => expect(page.locator(sel(term))).toContainText(value),
}
```

- **Pros:** maximal expressiveness; familiar to the cited lineage (Cucumber step definitions); any
  dynamic/parameterized/conditional logic.
- **Cons:** **it is the glue-code burden AAW set out to reduce.** Cucumber's pain is O(phrases) of
  hand-written, drifting glue; pure handlers re-import that. Less auditable, no static coverage check,
  higher floor, and the consumer can do arbitrary nondeterministic things at the edge of a deterministic
  core.

### Shape C — Hybrid: data-first with a code escape hatch (recommended)

Declarative map by default (Shape A); **any entry may be a function** for the cases that need it (Shape
B). AAW provides operation→interaction defaults so strings suffice in the common case.

```ts
{
  "glossary/components/delivery-fee.md": {
    choose: "[data-testid=choose-delivery-fee]",          // string → default interaction for `choose`
    write:  "[data-testid=delivery-fee-value]",
    check:  "[data-testid=flat-delivery-fee]",
    contain:"[data-testid=delivery-fee-table]",
    edit:   ({ value, page }) => page.getByRole("row", { name: value })  // escape hatch where needed
                                     .getByRole("button", { name: "Edit" }),
  },
}
```

- **Pros:** low floor (strings) **and** full ceiling (functions); the declarative majority stays
  auditable + coverage-lintable; progressive disclosure; code is the explicitly-nondeterministic zone,
  mirroring how ADR-0003 treats advisory. Best fit to "many orgs, low burden, still powerful."
- **Cons:** two modes to document/support; requires a well-chosen default operation→interaction table.

## 5. Why this is genuinely better than Cucumber (the crux for adoption)

Worth stating explicitly because it's the heart of your vision. Cucumber binds **phrases → code**, so
glue grows with the number of sentences and drifts as wording changes. AAW binds **`(termId,
operation)` → target**, resolved by the deterministic classifier — so the binding is **O(terms ×
operations), authored once per app and reused across every spec.** Map "Delivery Fee" once; every spec
that mentions it executes. That is precisely the "amortized burden / org-unlock" you described — and it
only holds if the binding is keyed by resolved `termId`/`operation` (data-first), not by surface phrases
(handlers). This is the strongest argument for Shape A/C over B.

## 6. Cross-cutting decisions (recommendations inline)

- **Key granularity:** start at `(termId, operationId)`; allow optional **scoping by section role /
  headingPath** for apps where the same term+op appears in two places (two "Save" buttons). Recommend:
  `(term, op)` default, optional `scope` field — don't build scope until a spec needs it.
- **UI-affordance vocab** (`comment prompt`, `saved confirmation`): a **separate namespace in the
  binding** (app UI elements), keeping the domain glossary clean. Don't invent domain terms for chrome.
- **Operation→interaction defaults:** AAW-provided table (`open/choose → click`, `write → fill`,
  `check → check`, `contain/appear → assertText`), consumer-overridable. Keeps the common case to
  selectors only.
- **Coverage validation:** emit a **bind-time diagnostic** listing `(term, op)` pairs the classifier
  produced but the binding doesn't cover — *before* execution. This is an ergonomics asset and a reason
  to favor data-first.
- **Determinism boundary:** declarative entries are the auditable core zone; function entries are the
  declared nondeterministic edge (record their presence in the run artifact, as advisory already does).

## 7. Recommendation

**Shape C (hybrid, data-first) + ratify the Dialect/Binding split (§3).** It is the only option that
serves "easily consumed by many orgs + low amortized burden + auditable/deterministic" without capping
power users, and it makes the Cucumber-beating property in §5 real.

## 8. Decisions I need from you

1. **Shape:** A, B, or C? (I recommend C.)
2. **Dialect/Binding split (§3):** ratify as two separate bundles? (I recommend yes.)
3. **Key granularity (§6):** `(term, op)` now with optional scope later — agree?
4. **UI-affordance vocab:** separate binding namespace vs. some other home — agree with separate?
5. **Coverage diagnostic:** is "bind-time unmapped-target report" a v0 must-have or a follow-up?

## 9. Out of scope / deferred

Non-Playwright executors, MSW/network binding, multi-page flows, parameterized fixtures, the binding
*file format/loader* (config wiring), and any LLM involvement. This RFC is the **shape**, not the
plumbing — once you pick, Codex implements the minimal slice (extend the spike's hardcoded map into the
chosen shape, still create-flat only).
