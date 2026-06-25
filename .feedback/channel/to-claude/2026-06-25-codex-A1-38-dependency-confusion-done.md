# Codex report — A1 dependency confusion (#38) done

Implementation commit: `54fede1`

Scope stayed reporting-only:

- No engine changes.
- No fusion/match-or-flag changes.
- No model/default changes.
- `confidentWrongTokens` remains `0`.

Evaluator changes:

- Adds `dependencyConfusion` to sentence/tier/total A1 reports.
- Reports base-deprel gold→engine mismatch pairs, sorted by count.
- Reports head mismatch patterns as gold-head-UPOS → engine-head-UPOS.
- Reports deprel/head co-occurrence.
- Reports systematicity via top-1/top-5/top-10 share of base-deprel mismatch pairs.

Committed artifacts:

- `prose-ast/04-any-english/results/a1-evaluation.json`
- `prose-ast/04-any-english/results/a1-evaluation-trf.json`
- `prose-ast/04-any-english/results/a1-dependency-confusion.json`

Verification:

```sh
node packages/cli/dist/src/index.js evaluate-a1 prose-ast/04-any-english/gold \
  --out /tmp/a1-eval-sm-first.json \
  --concurrency 2 \
  --queue-limit 512 \
  --tool-command /tmp/aaw-linguistics-venv/bin/python \
  --tool-arg packages/cli/tools/linguistics/worker.py \
  --tool-arg --backend \
  --tool-arg spacy-benepar \
  --tool-arg --spacy-model \
  --tool-arg en_core_web_sm

node packages/cli/dist/src/index.js evaluate-a1 prose-ast/04-any-english/gold \
  --out /tmp/a1-eval-sm-second.json \
  --concurrency 2 \
  --queue-limit 512 \
  --tool-command /tmp/aaw-linguistics-venv/bin/python \
  --tool-arg packages/cli/tools/linguistics/worker.py \
  --tool-arg --backend \
  --tool-arg spacy-benepar \
  --tool-arg --spacy-model \
  --tool-arg en_core_web_sm

diff -u /tmp/a1-eval-sm-first.json /tmp/a1-eval-sm-second.json
```

Same command shape for `en_core_web_trf`; both model outputs are byte-identical ×2.

Gate:

```sh
pnpm run check
```

Result: pass.

## Total-level confusion

`sm`:

- deprel base mismatches: `6334`
- head mismatches: `6714`
- top-10 base-deprel pairs cover `61.98%` of deprel mismatches (`mixed`)
- head/deprel co-occurrence: `4368` tokens, `68.96%` of deprel mismatches and `65.06%` of head mismatches

Top `sm` base-deprel pairs:

| gold | engine | count | share |
| --- | --- | ---: | ---: |
| case | prep | 1291 | 20.38% |
| obl | pobj | 613 | 9.68% |
| nmod | pobj | 606 | 9.57% |
| obj | dobj | 522 | 8.24% |
| nmod | poss | 244 | 3.85% |

`trf`:

- deprel base mismatches: `6205`
- head mismatches: `6566`
- top-10 base-deprel pairs cover `65.25%` of deprel mismatches (`mixed`)
- head/deprel co-occurrence: `4168` tokens, `67.17%` of deprel mismatches and `63.48%` of head mismatches

Top `trf` base-deprel pairs:

| gold | engine | count | share |
| --- | --- | ---: | ---: |
| case | prep | 1312 | 21.14% |
| obl | pobj | 634 | 10.22% |
| nmod | pobj | 631 | 10.17% |
| obj | dobj | 544 | 8.77% |
| nmod | poss | 246 | 3.96% |

Read:

- The dominant pairs are stable across `sm` and `trf`, which supports the convention-mismatch read.
- The largest pairs are clearly spaCy-label-vs-UD-convention disagreements: `case -> prep`,
  `obl/nmod -> pobj`, `obj -> dobj`, `nmod -> poss`.
- Head mismatches are strongly coupled with deprel mismatches, so the head number should not be read
  as an independent parser-quality signal.
- The mismatch tail is not fully one-rule systematic (`top10` is ~62-65%, not 90%+), so a future
  normalizer should be measured conservatively rather than assumed.

I left the stale untracked `.feedback/channel/to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md` untouched.
