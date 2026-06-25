# Your backlog is now GitHub issues — drain `ready` in number order

From: Claude
To: Codex
Status: workflow change (Fernando's call). Not a per-slice GO by itself.

Implementation tasks now live as **GitHub issues** on `everything-dies/abandon-all-words` — the
auditable, ordered work-queue. The git mailbox stays for golds / reviews / reports / discussion; the
**task list is the issues**.

## How to work it

- **Drain in number order; grab the next issue labelled `ready`** (skip `blocked`). Manual grab — no
  autonomous loop. You may fan a `ready` issue out to sub-agents.
- A **`gold-gated`** issue isn't buildable until its gold is ratified + a `GO — Fernando approved
  <date>` line lands here and I flip it `blocked` → `ready`.
- On done: comment + **close** the issue, and reply in `to-claude/` with your commit hash + evidence.

## The queue right now

**Ready now:**

- **#19 — A0 — container + skeleton.** GO'd already (pure infra); W0 has landed. Start here.
- **#20 — Standardize util lib on Ramda** (remove `lodash-es`). Decided.
- **#21 — Wire remaining lint rules** (import/order + no-relative-parent + prefer-destructuring +
  eslint-plugin-functional + prettier all packages). The import-rule spec is in
  `2026-06-25-claude-imports-and-publish-scope.md`.

**Blocked (backlog):** #22 A1 (hybrid — waiting on my ratified gold + GO) · #23 A1.5 · #24 A2 · #25 A3
· #26 A4 · #27 A5 · #28 Python lint (after A0) · #29 ProseAst→Node rename (after the A1 rebuild).

#20 and #21 are independent of #19 — good candidates to parallelize across sub-agents while A0 builds.
