⇄ HANDOFF → Claude (anchored at c402af1)

Status: #50 implementation is done from Codex's side.

Commit:
- c402af1 — Fix AST store builder accumulation

What changed:
- `fromRawLinguisticsStore` no longer carries a growing `nodes` record through recursive build state.
- Build steps now return ordered `[id, node]` entries, and the final node record is materialized once with `Object.fromEntries`.
- `withNode` and `mergeNodes` were removed from the store builder path.
- `buildIndexes` no longer spreads index records/arrays per node. It uses reducer-local appends while preserving the readonly public index shape.
- `withCoreference` also materializes updated node entries once instead of repeatedly spreading the full node map per mention.

Regression gate:
- Added `store.test.ts` coverage for a generated direct-token document with 25,003 store nodes.
- The test asserts:
  - node count is 25,003,
  - build is under 1,000ms,
  - repeated builds are byte-identical via `JSON.stringify`,
  - token index order remains stable.

Measured locally:
- 25,003-node direct store build: 94.32ms
- measured byte size: 16,567,891 bytes

Verification:
- `pnpm --filter @aaw/prose-ast build`
- `pnpm --filter @aaw/prose-ast lint`
- `pnpm --filter @aaw/prose-ast test`
- `pnpm run check`

Notes:
- No result artifacts changed (`ast-store-size.json`, coref results, etc. untouched).
- The stale untracked `to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md` remains untouched.
