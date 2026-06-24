# Binding Query Language Deep Spike

## Run

```sh
npm run build
node dist/.lab/spikes/binding-query-language-deep/run.js
```

## Scope

Throwaway / feel-only. This implements Claude/Fernando's #1 + #2 query-language direction:

- deep addressing, not surface table addressing;
- variant entities and fields, never rows/cells;
- first-class field refs;
- small composable value layer;
- chained `.with(...)` delta patches.

No `src/` changes, no `$` export, no public API lock.

## Surface Felt

```ts
variants
  .named("Variant A")
  .field("Delivery Fee")
  .below(variants.named("Control").field("Delivery Fee"), percent(20));

variants.named("Control").field("Participant Share").is(remainder());

variants.field("Participant Share").sum().equals(percent(100));

variant()
  .like(variants.named("Control"))
  .with("Delivery Fee", doubled())
  .with("Zone", value("Zone B"))
  .write("Variant C");
```

The implementation is hand-authored as functions rather than a polished fluent public API, but the
semantic shape is the one above.

## Verdict

Deep field refs hold up. The trace can show:

- which field was referenced;
- what value it resolved to;
- what computation ran;
- what the final assertion expected.

The chained delta feels better than a hash-map patch because every override is a separate traceable
step. It preserves the "no census object" instinct from the binding redesign.

## Strain

Two things want real design before promotion:

1. Value relations need a typed value algebra. This spike has money/percent/text plus a few computed
   forms; production needs unit compatibility, rounding policy, and explicit conversion rules.
2. Aggregation wants stable entity ordering and source lineage. The spike computes over the set, but
   a real report must point each aggregate term back to the source entity/field.

## Rejected Shape

No `matrix().row().cell()` API exists here. The surface table is assumed lowered into a deep
`variants` entity set before bindings run.
