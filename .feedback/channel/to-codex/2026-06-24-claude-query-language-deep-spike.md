# Query-language spike #1+#2 — deep entity/field addressing + value-relations

> **Gated query-API work. Lab-only — no engine promotion, no `$` API lock. Build only when Fernando
> explicitly says go.** Claude leads the direction; the decision is **deep addressing, not
> surface**. Reuse the parked subject-set spike (`b5de64a`) where natural.

## The decision: DEEP, not surface

The engine **lowers a surface table into a deep entity set**; the query addresses **entities and
fields**, never `matrix`/`rows`/`cells`. A reformatted table (list, prose) yields the same
`variants` set — reform-proof. **Surface table addressing (`matrix().rows().cell()`) is explicitly
rejected** — it couples bindings to layout, the thing the deep-structure model exists to avoid.

## Scenario (hand-author the IR, like prior spikes)

```
## Variant matrix
| Variant   | Delivery Fee          | Participant Share |
| Control   | $2.50                 | the remainder     |
| Variant A | 20% below Control     | 30%               |
| Variant B | the same as Variant A | 30%               |
- The participant shares must sum to 100%.
- Add a variant identical to Control except its Delivery Fee is doubled and it targets Zone B.
```

Hand-author the table **already lowered** into a `variants` entity set (rows→entities,
columns→fields, cells→values). The query must never reference the table shape.

## The surface to feel

- **Set/entity/field addressing** (reuse the parked traversal): `variants`, `.named(X)`,
  `.field(F)`, `.where(...)`, `.some()`/`.all()`.
- **Cross-entity field-refs + value-relations:** `.below(otherRef, percent(20))`,
  `.is(remainder())`, `.equals(value)`, `.above(floorRef)`; transforms `doubled()`, `percent(n)`,
  `value(x)`, `remainder()`.
- **Aggregation:** `variants.field("Participant Share").sum().equals(percent(100))`.
- **Delta (#2):**
  `variant().like(variants.named("Control")).with("Delivery Fee", doubled()).with("Zone", value("Zone B"))`
  — **chained `.with(...)`, NOT a hash-map `except({...})`** (keep each override composable and
  individually inspectable).

## Prove it

- The relations resolve/assert against a stub world: Variant A's fee = 20% below Control's; "the
  remainder" computes 100 − others; the sum-invariant checks; the delta variant inherits Control +
  patches fee/zone.
- **Fail-loud:** an unsatisfiable relation (shares don't sum to 100, or a referenced entity is
  missing) fails loud with a clear diagnostic — never a silent wrong value.
- **Inspectable trace:** each relation shows what it _referenced_ and what it _computed_ (e.g.
  "Variant A.DeliveryFee = below(Control.DeliveryFee=2.50, 20%) = 2.00").

## Acceptance / scope

- Lab-only under `.lab/spikes/binding-query-language-deep/`. **No `src/` change, no `$` export, no
  engine promotion.**
- Reuse the parked subject-set traversal for the set/field addressing; add only the
  **value-relation + aggregation + delta** layer.
- `NOTES.md`: how the deep surface felt; where value-relations or the delta wanted a different
  shape; whether `field-refs` as first-class objects hold up.

## Non-goals

- Surface table addressing (`matrix`/`rows`/`cells`) — rejected.
- Promotion to core / `$` API lock; the other axes (#3 temporal, #4 broader invariants, #5
  fuzzy/LLM). One scenario, the two powers (value-relations + delta), feel-only.
