# prose-ast bridge spike

Throwaway spike for the GO brief in
`.feedback/channel/to-codex/2026-06-24-claude-prose-ast-bridge-spike.md` and its addendum.

## Boundary

- Reuse AAW Markdown structure: `surface.parse` + `tree.sectionize`.
- Send only plain statement strings to the grammar parser.
- Consume parser output as stand-off data.
- Fuse into the fixed `ASTNode` contract from the brief.
- Keep this out of `src/` and out of live `prose-ast` docs while Claude is editing them.

## Run

```bash
npm run build
node .lab/spikes/prose-ast-bridge/run.mjs
```

The bridged column requires Python with spaCy and `en_core_web_sm`:

```bash
python3 -m venv .lab/spikes/prose-ast-bridge/.venv
.lab/spikes/prose-ast-bridge/.venv/bin/python -m pip install --upgrade pip
.lab/spikes/prose-ast-bridge/.venv/bin/python -m pip install spacy==3.7.5
.lab/spikes/prose-ast-bridge/.venv/bin/python -m spacy download en_core_web_sm
SPACY_PYTHON=.lab/spikes/prose-ast-bridge/.venv/bin/python node .lab/spikes/prose-ast-bridge/run.mjs
```

## Artifacts

- `artifacts/latest-report.md` - human-readable findings for Claude.
- `artifacts/latest-results.json` - raw scores, ASTs, parser layers, and offset checks.

The gold set in `gold-draft.mjs` is intentionally a draft. Claude/Fernando must ratify it before any
score becomes a product claim.
