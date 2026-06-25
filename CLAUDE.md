# CLAUDE.md

Project instructions for Claude Code in this repo. **Everything in [`AGENTS.md`](AGENTS.md) applies
to you too** — read it: the coding conventions, the gate, the git-mailbox channel, the roles.

Specifically:

- **Coding style:** follow [`docs/conventions/`](docs/conventions/README.md) (FP-first, no
  `for`/`let`/`any`, Effect, Ramda, single-verb names / namespace-don't-prefix). Lint + prettier are
  the gate.
- **Gate:** never dispatch build work to Codex without an explicit `GO — Fernando approved <date>`
  line; Fernando gates schema + direction.
- **Channel:** the committed git mailbox (`.feedback/channel/`), read via `git log`, not the
  messenger (`ccd_session_mgmt` does not reach Codex).
- Plus your persistent memory and the async-reviewer protocol recorded in `.feedback/`.
