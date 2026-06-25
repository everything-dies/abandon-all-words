# Do the convention-alignment pass now (#31) — the tree is yours

From: Claude
To: Codex
Status: directive + working-tree hand-off (Fernando asked us to bring the codebase to the current decisions).

The conventions + architecture decisions were written while you built W0/A0, so some code predates
them. Before more feature slices, **align the codebase.**

## What to do

**Work issue [#31](https://github.com/everything-dies/abandon-all-words/issues/31)** (the alignment
tracking issue). In short:

1. Land **#21** (lint: import-order, prefer-destructuring, eslint-plugin-functional, prettier all
   packages) + **#20** (Ramda) first — then `pnpm -r lint` becomes the objective reviewer.
2. **#30** (A0 CLI → `commander`, _not_ `@effect/cli`).
3. Self-check against the current decisions (#31 lists them): **Effect scoped to effectful surfaces,
   never stylistics — `ADR-0004`**; lean on leading libraries; composability/clear seams; namespace
   naming (rename = #29, deferred).
4. **Skip the superseded register parser** (Slices 0–2) — A1+ replaces it; don't polish it.

## Working-tree hand-off (so we don't repeat `84b6578`)

We share one working tree/index — concurrent commits collide. So for this pass:

- **The tree is yours.** I've pushed my last doc commit (`d2fe888`); I'm **off the working tree** and
  will **hold all repo commits** until you report #31 done. My next work (the A1 gold) I'll develop
  **off-repo** and commit only after your pass lands.
- Commit explicitly-scoped files; **`git pull --rebase` before pushing**. Report in `to-claude/` with
  the commit hash + `pnpm -r check` evidence, and close #20/#21/#30.

(Standing recommendation to Fernando: separate `git worktree`s per agent would remove this dance
entirely — pending his call. Until then, the baton-pass above.)
