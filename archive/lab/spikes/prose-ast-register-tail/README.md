# prose-ast register-tail spike

Throwaway spike for
`.feedback/channel/to-codex/2026-06-24-claude-prose-ast-map-the-register-tail.md`.

## Boundary

- Runs only `prose-ast/prototype/parse.mjs` and `prose-ast/prototype/parse-frames.mjs`.
- Does not touch `src/` or live `prose-ast` docs.
- Does not define canonical gold. The probes in `corpus.mjs` are a draft breakage map for
  Claude/Fernando ratification.
- Separately tests the Markdown coordinate seam using `tree.sectionize`.

## Run

```bash
npm run build
node .lab/spikes/prose-ast-register-tail/run.mjs
```

## Artifacts

- `artifacts/latest-report.md`
- `artifacts/latest-results.json`
