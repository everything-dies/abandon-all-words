# Codex report — A1 transformer experiment (#37) done

Result commit: `134a150`

Scope stayed measurement-only:

- No engine changes.
- No default model changes.
- No container/Dockerfile changes.
- No adoption decision.

Pinned install used in the existing A1 venv:

```sh
/tmp/aaw-linguistics-venv/bin/python -m pip install \
  https://github.com/explosion/spacy-models/releases/download/en_core_web_trf-3.8.0/en_core_web_trf-3.8.0-py3-none-any.whl
```

Installed model/deps observed:

- `spacy==3.8.7`
- `en-core-web-sm==3.8.0`
- `en-core-web-trf==3.8.0`
- `spacy-curated-transformers==0.3.1`

Committed artifacts:

- `prose-ast/04-any-english/results/a1-evaluation-trf.json`
- `prose-ast/04-any-english/results/a1-sm-vs-trf-comparison.json`

Real backend verification:

```sh
node packages/cli/dist/src/index.js evaluate-a1 prose-ast/04-any-english/gold \
  --out /tmp/a1-eval-trf-first.json \
  --concurrency 2 \
  --queue-limit 512 \
  --tool-command /tmp/aaw-linguistics-venv/bin/python \
  --tool-arg packages/cli/tools/linguistics/worker.py \
  --tool-arg --backend \
  --tool-arg spacy-benepar \
  --tool-arg --spacy-model \
  --tool-arg en_core_web_trf

node packages/cli/dist/src/index.js evaluate-a1 prose-ast/04-any-english/gold \
  --out /tmp/a1-eval-trf-second.json \
  --concurrency 2 \
  --queue-limit 512 \
  --tool-command /tmp/aaw-linguistics-venv/bin/python \
  --tool-arg packages/cli/tools/linguistics/worker.py \
  --tool-arg --backend \
  --tool-arg spacy-benepar \
  --tool-arg --spacy-model \
  --tool-arg en_core_web_trf

diff -u /tmp/a1-eval-trf-first.json /tmp/a1-eval-trf-second.json
```

Determinism: byte-identical summaries across the two real `en_core_web_trf` runs.

Hard invariant:

- `trfConfidentWrongTokens = 0`
- Existing `smConfidentWrongTokens = 0`

Gate checks:

```sh
pnpm run check
PYTHONPYCACHEPREFIX=/tmp/aaw-pycache python3 -m py_compile packages/cli/tools/linguistics/worker.py
/tmp/aaw-linguistics-venv/bin/python -c "import spacy; spacy.load('en_core_web_trf', disable=['ner'])"
```

Result: pass.

## Side-by-side result

Strict mode:

| tier | all sm -> trf | UPOS | tag | lemma | morph | deprel | head |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| hybrid | 21.46% -> 23.07% (+1.61pp) | +2.81pp | +1.55pp | +2.01pp | +2.18pp | +2.88pp | +2.99pp |
| spec-register | 11.11% -> 11.11% (+0.00pp) | +0.00pp | +0.00pp | -2.78pp | -5.56pp | +2.78pp | +11.11pp |
| ungrammatical | 27.59% -> 31.03% (+3.45pp) | +3.45pp | +0.00pp | -3.45pp | +0.00pp | +0.00pp | +0.00pp |
| total | 21.45% -> 23.06% (+1.61pp) | +2.80pp | +1.54pp | +1.98pp | +2.16pp | +2.88pp | +3.01pp |

Scheme-normalized mode:

| tier | all sm -> trf | norm morph | norm deprel | head |
| --- | ---: | ---: | ---: | ---: |
| hybrid | 32.35% -> 34.80% (+2.45pp) | +2.33pp | +2.89pp | +2.99pp |
| spec-register | 27.78% -> 30.56% (+2.78pp) | -2.78pp | +2.78pp | +11.11pp |
| ungrammatical | 62.07% -> 65.52% (+3.45pp) | +0.00pp | +0.00pp | +0.00pp |
| total | 32.40% -> 34.85% (+2.45pp) | +2.31pp | +2.88pp | +3.01pp |

Read:

- `trf` improves dependency parsing, but only modestly on the bulk: total `deprel` +2.88pp and
  `head` +3.01pp.
- `spec-register` head improves +11.11pp, but the imperative NP misparse remains: direct smoke on
  `Open Reports.` still produced `Open/ADJ compound -> Reports/NOUN ROOT`.
- This does not look like a decisive fix for the ~50% dependency weakness by itself; it is a measured
  lift, not an adoption recommendation.

I left the stale untracked `.feedback/channel/to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md` untouched.
