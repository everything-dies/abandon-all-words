# archive/

Superseded and historical material, **kept for reference/inspiration — not part of the active build.**
Nothing here is imported by the live parser pipeline (`packages/core`, `cli`, `markdown`, `prose-ast`) or
the validation harness. Everything was moved via `git mv`, so history is preserved (`git log --follow`).

## Contents (Phase A)

- `refs/abandon-all-words/` — a self-copy snapshot of the repo. Pure noise; referenced nowhere.
- `feedback/` — dated async-review **session logs**. The live git-mailbox channel stays at
  `.feedback/channel/`.
- `prose-ast/02-foundations/` — pre-pivot foundations design, superseded by `prose-ast/04-any-english/`.

## Pending (Phase B — coordinated de-wire, Codex)

The parked **`aaw` interpretation/Playwright layer** + **`.lab` spikes** + `prose-ast/01-current-state` +
`prose-ast/prototype` will land here once they're unwired from the build toolchain (workspace dep, tsconfig
references, eslint/playwright globs, scripts). See the channel GO for that phase.
