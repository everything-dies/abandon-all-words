# archive/

Superseded and historical material, **kept for reference/inspiration — not part of the active
build.** Nothing here is imported by the live parser pipeline (`packages/core`, `cli`, `markdown`,
`prose-ast`) or the validation harness. Everything was moved via `git mv`, so history is preserved
(`git log --follow`).

## Contents

- `refs/abandon-all-words/` — a self-copy snapshot of the repo. Pure noise; referenced nowhere.
- `feedback/` — dated async-review **session logs**. The live git-mailbox channel stays at
  `.feedback/channel/`.
- `prose-ast/02-foundations/` — pre-pivot foundations design, superseded by
  `prose-ast/04-any-english/`.
- `packages/aaw/` — legacy deterministic human-spec interpreter package, including its old tests and
  compiled artifacts. Superseded by the active `packages/{core,markdown,prose-ast,cli}` stack.
- `packages/prose-ast-register-parser/` — old Slice-0-2 register parser, its slice tests, and the
  now-orphaned slice gold fixtures. Archived because it carried hardcoded register word lists; the
  active `@aaw/prose-ast` package now exposes only the agnostic `v1` engine.
- `lab/` — archived `.lab` DPS fixtures, evaluation labels, visitor/binding experiments, and
  prose-ast spikes. This is no longer part of lint/build/test.
- `prose-ast/01-current-state/` — early prose-ast notes superseded by the live A1/A2 work under
  `prose-ast/04-any-english/`.
- `prose-ast/prototype/` — throwaway parser experiments and scoring scripts superseded by the active
  `packages/prose-ast` implementation and A1 validation harness.
- `prose-ast/03-build-contract/` — non-gold build-contract design docs. The live gold fixtures were
  promoted to `packages/prose-ast/test/fixtures/`.
- `scripts/` — DPS-only helper scripts that depended on the archived `.lab`/`aaw` cluster.
- `playwright.e2i.config.ts` — retired E2I Playwright config for the archived `aaw` runner.
- `tsconfig.lab.json` — retired TypeScript config that only compiled `.lab`.
- `prose-ast/spec-register-gold/` — a DPS-*specific* spec-register accuracy gold (+ design + sampler).
  Dropped on principle (2026-06-29): building a DPS-specific gold treats DPS as a target — the agnostic
  path is to measure the general **imperative register** (which `gold/a1-imperative.json`, GUM how-to,
  already covers) and fix any weakness generally, never with a verb list. Kept for inspiration.
- `prose-ast/04-any-english/augmentation/imperative-initial-batch.conllu` — rejected #68 synthetic
  imperative training batch. Archived because the rule-labeler/self-labeling approach was rejected for
  training; the stable parser does not consume it.

The active build no longer references these paths.
