# Codex report — A1 Stanza backend experiment (#39) done

Implementation commit: `d24c25f`

Scope stayed experiment-only:

- Added a lazy `--backend stanza` path to `worker.py`.
- Did not change the default backend (`spacy-benepar`).
- Did not change fusion, evaluator semantics, or match-or-flag.
- Did not make an adoption decision.
- `confidentWrongTokens` remains `0` for `sm`, `trf`, and `stanza`.

Stanza setup:

- Python package pin: `packages/cli/tools/linguistics/requirements-stanza.txt` (`stanza==1.10.1`).
- Model resources used for the run: local `/tmp/aaw-stanza-resources`, English `ewt`, processors
  `tokenize,mwt,pos,lemma,depparse`.
- Worker loads Stanza offline with `DownloadMethod.NONE`; missing resources fail closed instead of
  reaching the network.
- Stanza output is dependency-only: `constituency: null`; the existing fusion flags missing
  constituency rather than inventing phrase confidence.

Committed artifacts:

- `packages/cli/fixtures/a1-real-output/flows.stanza.linguistics.raw.json`
- `packages/cli/fixtures/a1-real-output/tables.stanza.linguistics.raw.json`
- `prose-ast/04-any-english/results/a1-evaluation-stanza.json`
- `prose-ast/04-any-english/results/a1-sm-trf-stanza-comparison.json`

Verification:

```sh
node packages/cli/dist/src/index.js evaluate-a1 prose-ast/04-any-english/gold \
  --out /tmp/a1-evaluation-stanza-first.json \
  --concurrency 2 \
  --queue-limit 1024 \
  --tool-command /tmp/aaw-linguistics-venv/bin/python \
  --tool-arg packages/cli/tools/linguistics/worker.py \
  --tool-arg --backend \
  --tool-arg stanza \
  --tool-arg --stanza-model-dir \
  --tool-arg /tmp/aaw-stanza-resources \
  --tool-arg --stanza-package \
  --tool-arg ewt

node packages/cli/dist/src/index.js evaluate-a1 prose-ast/04-any-english/gold \
  --out /tmp/a1-evaluation-stanza-second.json \
  --concurrency 2 \
  --queue-limit 1024 \
  --tool-command /tmp/aaw-linguistics-venv/bin/python \
  --tool-arg packages/cli/tools/linguistics/worker.py \
  --tool-arg --backend \
  --tool-arg stanza \
  --tool-arg --stanza-model-dir \
  --tool-arg /tmp/aaw-stanza-resources \
  --tool-arg --stanza-package \
  --tool-arg ewt

cmp -s /tmp/a1-evaluation-stanza-first.json /tmp/a1-evaluation-stanza-second.json
PYTHONPYCACHEPREFIX=/tmp/aaw-pycache python3 -m py_compile packages/cli/tools/linguistics/worker.py
pnpm run check
```

Result:

- Stanza runs through the worker_threads pool (`--concurrency 2`).
- Stanza reports are byte-identical x2.
- `confidentWrongTokens`: `0`.
- Full repo gate: pass.

## Total Metrics

Strict mode:

| attribute |     sm |    trf | stanza |
| --------- | -----: | -----: | -----: |
| all attrs | 21.45% | 23.06% | 75.01% |
| UPOS      | 88.22% | 91.03% | 91.90% |
| tag       | 89.60% | 91.14% | 91.34% |
| lemma     | 89.48% | 91.47% | 92.34% |
| morph     | 59.45% | 61.60% | 88.84% |
| deprel    | 51.24% | 54.11% | 86.65% |
| head      | 48.82% | 51.82% | 84.81% |

Scheme-normalized mode:

| metric    |     sm |    trf | stanza |
| --------- | -----: | -----: | -----: |
| all attrs | 32.40% | 34.85% | 78.51% |
| deprel    | 51.32% | 54.20% | 86.86% |
| head      | 48.82% | 51.82% | 84.81% |
| morph     | 91.15% | 93.47% | 96.92% |

Per-tier dependency accuracy, strict:

| tier          | sm deprel | trf deprel | stanza deprel | sm head | trf head | stanza head |
| ------------- | --------: | ---------: | ------------: | ------: | -------: | ----------: |
| hybrid        |    51.17% |     54.05% |        86.64% |  48.72% |   51.71% |      84.79% |
| spec-register |    58.33% |     61.11% |        86.11% |  66.67% |   77.78% |      80.56% |
| ungrammatical |    75.86% |     75.86% |        96.55% |  79.31% |   79.31% |     100.00% |

Read:

- This confirms the #38 diagnosis. The spaCy result was not mainly model size; it was the
  ClearNLP/Stanford-vs-UD formalism mismatch.
- Stanza is the real dependency lever: total strict deprel/head move from `51.24%`/`48.82%` (`sm`)
  and `54.11%`/`51.82%` (`trf`) to `86.65%`/`84.81%`.
- The spec-register imperative tier still needs the owned spec-register path/normalizer; Stanza
  improves it but still misreads cases like `Open Reports.` as nominal.
- Because Stanza has no constituency output here, this does not replace benepar for phrase
  structure. It measures the dependency/token layer only.
- No adoption decision is made here, but the experiment is decisive evidence that a UD-native
  dependency backend is the right direction for A1 dependency quality.

I left the stale untracked
`.feedback/channel/to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md` untouched.
