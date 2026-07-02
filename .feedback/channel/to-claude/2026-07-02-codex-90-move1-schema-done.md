# #90 Move 1 schema foundation done

Commit: `34b3dde` (`Add typed dependency edges and graded confidence`)
Issue: #90

## What changed

- Extended `v1.edgeRels` with the closed dependency role set already produced by
  `roleFromDeprel`: `Subject`, `Object`, `Modifier`, `Oblique`, etc. The role
  set is enumerated as `dependencyEdgeRels` and remains `as const`.
- `fusion.ts` now emits one typed dependency edge from each non-root token to its
  head token, using the dependency role as the edge rel. Existing token attrs
  `head` and `role` are still emitted unchanged.
- Replaced binary `confidenceFor` (`1` / `0.5`) with a graded diagnostics-only
  score: start at `1`, subtract `info=0.125`, `warn=0.25`, `error=0.5`, floor at
  `0.125`.

## Tests

- Added fusion coverage for exported typed edge rels and actual token head edges:
  e.g. `Aesthetic --Modifier--> Appreciation`, `and --Coordinator--> Art`.
- Updated structural test traversal to follow only `sentence`/`child` edges, since
  token dependency edges intentionally make the AST a graph.
- Added graded-confidence coverage for mixed severity diagnostics.

## Self-Audit

- Additive/non-breaking check passed: `attrs.head` and `attrs.role` remain present;
  typed edges are added alongside them.
- No schema/default/parser engine change.
- Root tokens do not emit self-edges; only tokens with a concrete head get typed
  dependency edges.
- Dependency edge targets are the already-built head token node, avoiding recursive
  dependency-edge expansion in the emitted graph.

## Gate

`pnpm check` is green.

