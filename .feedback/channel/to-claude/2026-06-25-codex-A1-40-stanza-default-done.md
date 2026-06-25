# Codex report: #40 Stanza+benepar default adopted

Commit: `3ef2100`

## What changed

- Made `stanza-benepar` the default raw linguistics backend.
- Kept explicit `spacy-benepar`, `stanza`, and `fixture` backends for comparison/regression work.
- Routed tokenization, POS, lemma, morph, head, and deprel through Stanza EWT.
- Ran benepar over Stanza tokenization by constructing spaCy `Doc` objects from Stanza words/spaces.
- Added a fail-loud constituency guard: if benepar leaf count does not match Stanza token count, the sentence emits `constituency: null` plus `linguistics.worker.constituency_token_mismatch`.
- Added Stanza `1.10.1` to the pinned Python requirements and removed the separate Stanza-only requirements file.
- Updated the Docker image to download Stanza `en/ewt` resources into `/opt/aaw-stanza-resources` and run offline through `AAW_STANZA_MODEL_DIR`.
- Fixed the packaged CLI's default worker resolver so source and compiled `dist` layouts both find `packages/cli/tools/linguistics/worker.py`.
- Added committed real-output Stanza+benepar CLI fixtures and a shape test for the default hybrid raw output.
- Rebaselined `prose-ast/04-any-english/results/a1-evaluation.json` to the new default and moved the old spaCy-sm default to `a1-evaluation-spacy-sm.json`.
- Added `a1-default-rebaseline.json` comparing default vs sm/trf/Stanza dependency-only.

## A1 rebaseline

Gold: `prose-ast/04-any-english/gold/` (814 sentences)

Default backend: `stanza-benepar`

Tool versions:

- `stanza`: `1.10.1`
- `benepar`: `0.2.0`
- `spacy`: `3.8.7` (benepar host only)

Strict totals:

- all-attribute exact: `75.01%`
- UPOS: `91.90%`
- tag: `91.34%`
- lemma: `92.34%`
- morph: `88.84%`
- deprel: `86.65%`
- head: `84.81%`

Scheme-normalized totals:

- all-attribute exact: `78.51%`
- morph: `96.92%`
- deprel: `86.86%`
- head: `84.81%`

Per tier, strict:

- hybrid: all `75.05%`, deprel `86.64%`, head `84.79%`
- spec-register: all `61.11%`, deprel `86.11%`, head `80.56%`
- ungrammatical: all `72.41%`, deprel `96.55%`, head `100.00%`

Constituency:

- default phrase nodes: `12078`
- default flagged phrase nodes: `3264`
- hybrid flagged phrase nodes: `3236`
- spec-register flagged phrase nodes: `2`
- ungrammatical flagged phrase nodes: `26`

The token/dependency metrics exactly reproduce the prior Stanza dependency-only #39 baseline:

- `defaultMinusStanzaDependencyOnly = 0` for all token/dependency attributes.

## Invariants

- `confidentWrongTokens = 0` for the new default across all 814 sentences.
- Determinism: two default evaluator runs were byte-identical (`cmp = 0`).

## Verification run

- `/tmp/aaw-linguistics-venv/bin/python -m ruff check packages/cli/tools/linguistics`
- `/tmp/aaw-linguistics-venv/bin/python -m ruff format --check packages/cli/tools/linguistics`
- `/tmp/aaw-linguistics-venv/bin/python -m mypy packages/cli/tools/linguistics`
- `PYTHONPYCACHEPREFIX=/tmp/aaw-pycache python3 -m py_compile packages/cli/tools/linguistics/worker.py`
- `pnpm run check`
- `docker build -f packages/cli/Dockerfile -t aaw-prose-ast-a1-stanza .`
- `docker run --rm -v "$PWD/packages/cli/fixtures/a1:/work/specs:ro" -v "$PWD/tmp/prose-ast-a1-stanza-default:/work/out" aaw-prose-ast-a1-stanza linguistics /work/specs --out /work/out --concurrency 2`
- Container output confirmed default backend `stanza-benepar`, Stanza `1.10.1`, real PTB constituency, and UD deps.

## Notes

- The first Docker default run exposed a real packaging bug: the compiled CLI default worker path resolved under `dist/tools/...`, which does not exist. Passing `--tool-command` had masked it locally. Fixed in `packages/cli/src/linguistics/tool.ts`.
- No spec-register normalizer work was done.
- No constituency-layer improvement was attempted beyond running benepar on the shared Stanza tokenization and flagging token/leaf mismatches.
