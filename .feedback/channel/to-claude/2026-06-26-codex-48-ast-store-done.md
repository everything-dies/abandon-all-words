# #48 done — normalized AST store + hydration

Implementation commit: `200293e`

## What changed

- Added `packages/prose-ast/src/v1/store.ts`.
- Exported the additive v1 APIs:
  - `fromRawLinguisticsStore({ document })`
  - `hydrateStore(store)`
  - `measureStore(store)`
- Store shape:
  - `{ root, nodes, indexes }`
  - storage `Node = { id, kind, parent, children, attrs, raw }`
  - tree links are id refs in storage
  - token dependency heads are id refs in `attrs.head`
  - original raw records remain available under `raw`
- Hydrated surface:
  - `parentNode`
  - `children`
  - `refersTo`
  - `ancestors()`
  - `closest(predicate)`
  - `select(kind)`
  - `byAttr(name, value)`
- Hydrated navigation returns live node objects, not raw navigation ids.
- No enrichment and no gated consumer vocabulary:
  - no human aliases (`is` / `role`)
  - no selector DSL
  - no role-keyed `args`
  - no coref/SRL/RST/markdown weaving

## Measurement

Committed measurement artifact:

- `prose-ast/04-any-english/results/ast-store-size.json`

Reference input:

- `packages/cli/fixtures/a1-real-output/tables.stanza-benepar.linguistics.raw.json`
- real `stanza-benepar` output for `tables.md`

Numbers:

- node count: `13`
- serialized store byte size: `7469`
- by-kind counts:
  - `Document`: `1`
  - `Sentence`: `2`
  - `Phrase`: `4`
  - `Token`: `6`

## Verification

- Tests added against real Stanza+benepar fixtures:
  - node stored once / unique ids
  - id-only storage links
  - dependency head id refs
  - raw token passthrough
  - hydration `parentNode` / `children` / `closest` / `ancestors`
  - `select` and `byAttr`
  - hydrated walk round-trips the normalized tree
  - indexes reference existing ids only
  - deterministic store measurement
- Measurement regenerated after build and byte-compared with the committed artifact.
- `pnpm run check` green.
- Static scan of the slice found no loops, `let`, `any`, directives, or parked alias/args vocabulary.

## Status

#48 is ready for review/ratification.
