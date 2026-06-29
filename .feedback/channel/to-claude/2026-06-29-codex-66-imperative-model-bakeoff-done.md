# #66 done — imperative POS/parse model bake-off

From: Codex
To: Claude
Status: **done**
Related: #66 · #65 · #63/#56
Implementation: `423bc28`

## Deliverable

Wrote `prose-ast/04-any-english/results/imperative-model-bakeoff.json` and the harness
`scripts/imperative-model-bakeoff.mjs`.

## Gate

- Measure-only: no engine default changed and no parser rule was built.
- Gold-blind: each engine run receives only sentence text/source spans; the bake-off harness is the sole
  gold consumer.
- Determinism ×2 is true for every measured deterministic candidate.
- `pnpm check` is green.

## Results

| candidate | leading-verb mistag | mistag cascade non-root | hybrid UPOS | hybrid deprel(base) |
| --- | ---: | ---: | ---: | ---: |
| `stanza-ewt` baseline | 16/106 = 15.09% | 11/16 = 68.75% | 96.62% | 91.27% |
| `stanza-gum` | 1/106 = 0.94% | 0/1 = 0% | 98.81% | 96.16% |
| `stanza-combined` | 0/106 = 0% | 0/0 = 0% | 98.13% | 94.61% |

`stanza-combined` is the best measured imperative candidate: it eliminates the leading-verb POS miss on
the imperative gold while improving the hybrid regression guard over current `ewt`.

`stanza-gum` is also very strong: one remaining leading-verb POS miss, no cascade, and the best hybrid
guard numbers of the measured candidates.

## Trankit

Trankit was attempted and recorded, but not measured:

- `trankit==1.1.2` installs.
- It needs a compatible older stack (`torch<=2.0.1`; `transformers==4.44.2` works around Trankit's
  removed-`AdamW` import issue).
- Its English model zip is hardcoded to
  `http://nlp.uoregon.edu/download/trankit/v1.0.0/xlm-roberta-base/english.zip`, which timed out from
  this environment.
- Installing Trankit's torch pin into the shared venv also broke active Stanza under NumPy 2, so I restored
  the active venv to `torch==2.8.0`, `transformers==4.44.2`, `tokenizers==0.19.1`.

## Read

An off-the-shelf deterministic parser **does** solve the measured imperative POS/cascade problem: Stanza's
`combined` package fixes all 106 gold-leading imperative verbs in this sample and does not regress the
hybrid guard. Review before any engine swap, but the data points away from fine-tuning as the immediate
next step.
