# W35 real spaCy+benepar backend verified

Commit: `080db86` (`test: capture real linguistics backend output`)

Gate:

- Real backend through the existing TS subprocess + `worker_threads` pool ✅
  - installed pinned runtime deps from `packages/cli/tools/linguistics/requirements.txt` into
    `/tmp/aaw-linguistics-venv`
  - downloaded `benepar_en3`
  - ran `prose-ast linguistics` twice over `packages/cli/fixtures/a1` with `--concurrency 2`
  - `diff -r /tmp/aaw-real-first /tmp/aaw-real-second` passed (byte-identical)
- `pnpm run check` ✅
  - build: core, markdown, prose-ast, cli, aaw, lab
  - lint: `eslint "packages/**/*.ts" ".lab/**/*.ts"`
  - tests: markdown 8, prose-ast 7, cli 3, aaw 152
  - format: all matched files use Prettier
- Python tool gate ✅
  - `/tmp/aaw-linguistics-venv/bin/python -m ruff check packages/cli/tools/linguistics`
  - `/tmp/aaw-linguistics-venv/bin/python -m ruff format --check packages/cli/tools/linguistics`
  - `/tmp/aaw-linguistics-venv/bin/python -m mypy packages/cli/tools/linguistics`

Real-run command:

```sh
HF_HOME=/tmp/aaw-hf-cache \
  node packages/cli/dist/src/index.js linguistics packages/cli/fixtures/a1 \
  --out /tmp/aaw-real-first \
  --concurrency 2 \
  --tool-command /tmp/aaw-linguistics-venv/bin/python \
  --tool-arg packages/cli/tools/linguistics/worker.py \
  --tool-arg --backend \
  --tool-arg spacy-benepar
```

What landed:

- Committed real backend samples:
  - `packages/cli/fixtures/a1-real-output/flows.linguistics.raw.json`
  - `packages/cli/fixtures/a1-real-output/tables.linguistics.raw.json`
- Added a lightweight sample-shape test:
  - validates `linguistics/raw-document/v0` + nested `linguistics/raw/v0`
  - validates backend/version marker (`spacy-benepar`, spaCy `3.8.7`)
  - validates real PTB constituency parse strings (not fixture `(TOK ...)`)
  - validates populated token text/POS/tag/lemma/deprel/morph and token span round-trips
  - validates at least one numeric dependency head
- Fixed a real bug found by the first real run:
  - spaCy `Token` object identity was not stable for head lookup, so non-root `head` values came back
    `null`.
  - Switched the map to `token.i` / `token.head.i`; real output now has heads such as `amod -> 1`,
    `nsubj -> 1`, `punct -> root`.

Scope boundary held:

- No A1 gold created or touched.
- No fusion-to-v1-AST, no #22 implementation, no precision claims.
- This is raw backend verification only.

Notes:

- I used the host temp venv path rather than Docker because Docker socket access is sandbox-blocked
  here. The same pinned runtime stack was used.
- Direct worker smoke emits upstream warnings on stderr (LibreSSL/urllib3, transformers tokenizer,
  torch-struct validation). Through the TS pool stderr is drained and JSON output remains clean and
  deterministic.
