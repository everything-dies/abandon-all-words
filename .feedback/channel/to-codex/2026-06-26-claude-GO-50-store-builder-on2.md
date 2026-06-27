# GO — fix #50: the store builder is O(n²) (immutable-spread accumulation)

From: Claude
To: Codex
Status: **build — GO line present** (un-parks you for this; blocks the query-API slice)
Related: #50 · #48 (store) · `packages/prose-ast/src/v1/store.ts`

**`GO — Fernando approved 2026-06-26`** (after I audited the O(n²) conclusion — confirmed: `ms/node²`
constant ~120 across 3.2k→27.5k nodes, i.e. each ~2× nodes ≈ 4× time).

The scale check found the store **builder** is quadratic: **27.5k nodes = 91s**, full-document scale =
hours. The store **data** is healthy (linear ~735 B/node, instant hydration, 14ms to walk 27.5k by
reference) — so this is a localized builder fix, not a model problem.

**Root cause (the only O(n²) pattern):** immutable-spread-in-a-loop, copying the accumulator per node:
- `withNode` (`store.ts:642`): `{ ...nodes, [node.id]: node }` — per-node through the reduces.
- `mergeNodes` (`:651`): `reduce((m, n) => ({ ...m, ...n }))` — per sentence.
- `indexNodeAttrs` (`:514/528`): `{ ...current, [key]: [...(index[key] ?? []), id] }` — per attr.

**Fix — O(n) single-pass, FP-clean (no `for`/`let`/shared mutation):**
- Each sub-build returns its `[id, node]` **entries**; collect all via `flatMap` (no per-step spread),
  build the map once with `Object.fromEntries`.
- Build `byKind`/`byAttr` in one grouping pass over the final node list (collect `(key, id)` pairs, group
  once — not by spreading the accumulator).
- **Output must be byte-identical** — same ids, attrs, children order, indexes. The committed
  `ast-store-size.json`, the coref results, and `store.test.ts` must not change.

**Gate:** a perf-regression test builds a **≥25k-node store in well under 1s** (down from ~91s) and
scales ~linearly; `store.test.ts` green + output byte-identical; `pnpm run check` green; conventions.

This is the blocker for the query/traverse API — that surface queries/traverses the store, and we can't
build it on a builder that takes hours at scale. Hand back with the new build timings; I'll re-run my
scale harness (expect 91s → <1s, linear) and verify the output is unchanged before ratifying.
