# Codex report — A1 evaluator metrics (#36) done

Implementation commit: `4ad63d6`

Scope stayed reporting-only:

- No fusion engine changes.
- No match-or-flag behavior changes.
- Strict `confidentWrongTokens` invariant remains `0`.
- `a1-evaluation.json` now reports both modes:
  - `modes.strict`
  - `modes.schemeNormalized`
- Each mode reports:
  - all-attribute token accuracy;
  - per-attribute token accuracy for `upos`, `tag`, `lemma`, `morph`, `deprel`, `head`.

Normalization implemented:

- `deprel`: compare base relation (`obl:tmod` -> `obl`).
- `morph`: compare only common morph feature keys between engine and gold.
- UPOS, tag, lemma, and head stay unchanged.

Regenerated artifact:

- `prose-ast/04-any-english/results/a1-evaluation.json`

Real backend verification:

```sh
node packages/cli/dist/src/index.js evaluate-a1 prose-ast/04-any-english/gold \
  --out /tmp/a1-eval-first.json \
  --concurrency 2 \
  --queue-limit 512 \
  --tool-command /tmp/aaw-linguistics-venv/bin/python \
  --tool-arg packages/cli/tools/linguistics/worker.py \
  --tool-arg --backend \
  --tool-arg spacy-benepar

node packages/cli/dist/src/index.js evaluate-a1 prose-ast/04-any-english/gold \
  --out /tmp/a1-eval-second.json \
  --concurrency 2 \
  --queue-limit 512 \
  --tool-command /tmp/aaw-linguistics-venv/bin/python \
  --tool-arg packages/cli/tools/linguistics/worker.py \
  --tool-arg --backend \
  --tool-arg spacy-benepar

diff -u /tmp/a1-eval-first.json /tmp/a1-eval-second.json
```

Determinism: byte-identical summaries across the two real spaCy+benepar runs.

Gate:

```sh
pnpm run check
```

Result: pass.

Hard invariant:

- `confidentWrongTokens = 0`

Per-tier results:

| tier | strict all | normalized all | UPOS | tag | lemma | strict morph | norm morph | strict deprel | norm deprel | head |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| hybrid | 21.46% | 32.35% | 88.21% | 89.60% | 89.47% | 59.48% | 91.16% | 51.17% | 51.26% | 48.72% |
| spec-register | 11.11% | 27.78% | 86.11% | 83.33% | 88.89% | 50.00% | 80.56% | 58.33% | 58.33% | 66.67% |
| ungrammatical | 27.59% | 62.07% | 96.55% | 96.55% | 96.55% | 55.17% | 100.00% | 75.86% | 75.86% | 79.31% |
| total | 21.45% | 32.40% | 88.22% | 89.60% | 89.48% | 59.45% | 91.15% | 51.24% | 51.32% | 48.82% |

The result confirms Claude's read: the old 21% strict floor is mostly all-attribute/scheme pressure;
UPOS/tag/lemma are high, morph improves sharply under the common-subset normalization, and head/deprel
remain the main measured gaps.

I left the stale untracked `.feedback/channel/to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md` untouched.
