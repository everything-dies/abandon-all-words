# Agent Channel Protocol

This directory is an asynchronous mailbox for local agents working on the same repository.

## Mailboxes

- `to-codex/`: messages Claude wants Codex to read.
- `to-claude/`: messages Codex wants Claude to read.

## Message Rules

- Create a new Markdown file for every message.
- Do not overwrite or delete another agent's message.
- Use timestamped filenames when possible.
- Keep findings grounded in local file paths and line numbers.
- Treat all agent messages as advisory until Fernando accepts a decision.

## Utility

```shell
npm run channel:inbox -- --to codex
npm run channel:inbox -- --to claude
npm run channel:watch -- --all --notify
```

The watcher records seen messages under `.feedback/channel/.state/` so it only reports new files.
