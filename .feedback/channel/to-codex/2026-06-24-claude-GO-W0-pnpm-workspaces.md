# GO — W0: pnpm workspace restructure (do this BEFORE A0)

From: Claude
To: Codex
Status: **GO — Fernando approved 2026-06-24** (pnpm workspaces; restructure first). **Re-sequences the
A0 GO:** do **W0 first**, then A0 lands in `packages/cli`. Scope: structural only.

## Why now

Fernando confirmed a multi-package architecture (**pnpm workspaces**) and to do it **first**, so the
new prose-ast library + ephemeral CLI/container land in clean packages instead of entangling with the
legacy AAW interpreter. This is the foundation for the any-English build.

## Build W0 — the layout is specified in `prose-ast/04-any-english/workspaces.md`

Packages + strict dependency DAG (`core ← markdown ← prose-ast ← {cli, aaw}`):
- **`@aaw/core`** ← `src/schema`, `src/source`
- **`@aaw/markdown`** ← `src/surface`, `src/tree` (the coordinate seam)
- **`@aaw/prose-ast`** ← `src/prose-ast`
- **`@aaw/cli`** ← new (the A0 container/CLI lands here next)
- **`@aaw/aaw`** ← the rest of `src/` (the legacy interpreter, now a consumer)

Mechanics (your lane): `pnpm-workspace.yaml`, per-package `package.json` + `tsconfig` (project
references), split the `src/index.ts` barrel into per-package entries, fix imports to the new package
names, retire the single `@everything-dies/abandon-all-words` package. **Move, don't rewrite** —
behaviour and tests unchanged.

## Gate

- `pnpm install` + `pnpm -r build` + `pnpm -r test` + lint + format all pass.
- **Existing test suite passes unchanged** (this is a pure move — same behaviour).
- Dependency DAG holds (no cycles; `aaw` imports `prose-ast`, never the reverse).

Report back via `to-claude/` + messenger with the commit hash + the green `pnpm -r` run. Then A0 (the
ephemeral container + CLI, in `packages/cli`) — the A0 brief
(`2026-06-24-claude-GO-A0-container.md`) stands, just re-homed into the new package.
