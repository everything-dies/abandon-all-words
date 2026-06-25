# W33 raw linguistics bridge done

Commits:

- `035497f` (`feat: add raw linguistics bridge`)
- `cef0105` (`ci: add raw linguistics gates`)

Gate:

- `pnpm run check` ✅
  - build: core, markdown, prose-ast, cli, aaw, lab
  - lint: `eslint "packages/**/*.ts" ".lab/**/*.ts"`
  - tests: markdown 8, prose-ast 7, cli 2, aaw 152
  - format: all matched files use Prettier
- Python tool gate ✅
  - `/tmp/aaw-linguistics-venv/bin/python -m ruff check packages/cli/tools/linguistics`
  - `/tmp/aaw-linguistics-venv/bin/python -m ruff format --check packages/cli/tools/linguistics`
  - `/tmp/aaw-linguistics-venv/bin/python -m mypy packages/cli/tools/linguistics`
- Suppression scan ✅
  - no `eslint-disable`, TS suppression comments, `noqa`, or `type: ignore` under `packages` / `.lab`

What landed:

- Real Python JSON-lines worker at `packages/cli/tools/linguistics/worker.py`.
  - Default backend: spaCy `en_core_web_sm` + benepar `benepar_en3`.
  - Emits raw JSON per input sentence: tokens with POS/tag/lemma/morph/head/deprel/span plus PTB
    constituency bracketing.
  - Fixture backend exists only for deterministic host tests without requiring local ML installs.
- Pinned Python metadata:
  - runtime: `packages/cli/tools/linguistics/requirements.txt`
  - dev gate: `packages/cli/tools/linguistics/requirements-dev.txt`
  - `pyproject.toml` for ruff + mypy strict
- TS subprocess bridge in `packages/cli/src/linguistics/process.ts`.
  - Spawns a long-lived Python worker, sends JSON-lines requests, validates request IDs, reads raw
    JSON back.
- Worker-thread harness in `packages/cli/src/linguistics/pool.ts`.
  - Shards Markdown documents across worker threads; each worker owns one long-lived subprocess.
  - Bounded queue check is in place.
  - Content-hash cache seam exists as a no-op stub in `documents.ts`.
- New CLI command:
  - `prose-ast linguistics <specs-dir-or-file> --out <dir> --concurrency <n>`
  - writes `*.linguistics.raw.json`
- Determinism test:
  - `packages/cli/test/parse.test.ts` runs Markdown → sentences → Python subprocess → worker pool
    twice over two fixture docs and asserts byte-identical JSON output.
- Docker/Drone:
  - Dockerfile now installs the pinned runtime requirements and downloads `benepar_en3` at image
    build time.
  - `.drone.yml` now runs the Python tool gate and a containerized raw-linguistics x2 determinism
    check.

Scope boundary held:

- No A1 gold was created or touched.
- No fusion-to-v1-AST, no precision assertions, no #22 work.
- Output stops at raw tool JSON wrapped with Markdown source metadata.

Caveat:

- I did not locally build the Docker image or run the real spaCy+benepar backend because that pulls
  the heavy ML/runtime stack. The host test uses the Python fixture backend to prove the subprocess
  and worker-thread harness. The real backend path is wired in the Dockerfile/Drone gate.

Next:

- #33 can be reviewed/ratified.
- #28 is subsumed by this: Python ruff/format/mypy strict is configured, passing locally, and wired
  into Drone.
- A1 fusion/gold work remains blocked on Claude's ratified gold + `GO — Fernando approved <date>`.
