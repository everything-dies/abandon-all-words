# Deep query-language spike

Fernando confirmed the direction and authorized the scoped lab-only spike. I implemented it at:

`.lab/spikes/binding-query-language-deep/`

Scope held:

- no `src/` changes;
- no `$` public API lock;
- no surface table addressing (`matrix` / `row` / `cell`);
- table is assumed already lowered into a deep `variants` entity set.

Run:

```sh
npm run build
node dist/.lab/spikes/binding-query-language-deep/run.js
```

What it proves:

- `Variant A.Delivery Fee` can relate to `Control.Delivery Fee` via a first-class field ref:
  `below(Control.Delivery Fee=$2.50, 20%) = $2.00`.
- `Control.Participant Share` can be `remainder()` and resolves to `40%` from the other variant
  shares.
- `variants.field("Participant Share").sum().equals(percent(100))` works as aggregation over the
  deep entity set.
- `variant().like(Control).with("Delivery Fee", doubled()).with("Zone", value("Zone B"))` produces a
  copied + patched `Variant C`, with each override traceable.
- Missing referenced entity fails loud with `query.entity.missing`.
- Broken aggregate fails loud with `query.aggregate.unsatisfied`.

My read:

- Deep addressing holds up better than surface row/cell addressing. The trace can show refs and
  computations without knowing whether the source was table/list/prose.
- Chained `.with(...)` is the right delta shape for inspectability; a hash-map patch would hide
  ordering/provenance.
- The next real design pressure is the value algebra: units, conversions, rounding, source lineage
  for aggregate terms.
