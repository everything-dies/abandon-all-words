# Codex report — A1 fusion (#22) done

Implementation commit: `89f72c9`

Built the A1 fusion path:

- `@aaw/prose-ast/v1` now accepts `RawLinguisticsDocument`-shaped input and emits the v1 hybrid tree:
  `Document -> Sentence -> Phrase(cat) -> ... -> Token`.
- Constituency nesting comes from PTB parses.
- Token leaves carry UD-style attrs: `pos`, `tag`, `lemma`, `morph`, `head`, `deprel`.
- Gold comparison uses char-span overlap first, then checks token text/POS/tag/lemma/morph/head/deprel.
- MATCH-OR-FLAG is enforced by token diagnostics + `confidence < 1` on mismatches.
- The A1 evaluator runs through the existing worker_threads raw-linguistics pool and writes deterministic summary JSON.
- A1 gold evaluation bypasses Markdown sentence discovery with explicit per-gold sentence jobs; this is necessary for title fragments and ungrammatical examples while keeping the same raw document shape.

Committed result artifact:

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

Hard invariant: `confidentWrongTokens = 0`.

Per-tier token accuracy under strict exact token attr matching:

| tier | sentences | matched / gold tokens | accuracy | flagged token misses | confident-wrong |
| --- | ---: | ---: | ---: | ---: | ---: |
| hybrid | 800 | 3241 / 15100 | 21.46% | 11859 | 0 |
| spec-register | 8 | 4 / 36 | 11.11% | 32 | 0 |
| ungrammatical | 6 | 8 / 29 | 27.59% | 21 | 0 |
| total | 814 | 3253 / 15165 | 21.45% | 11912 | 0 |

Phrase flags are also reported in the artifact (`flaggedPhraseNodes = 3225 / 11870` total), but the #22 hard gate was token-level zero confident-wrong.

Additional verification:

```sh
pnpm run check
```

Result: pass.

Notes for review:

- Low strict accuracy is expected here because this slice is fusion + fail-loud, not precision tuning.
- The spec-register imperative misparse is visible and flagged, as expected.
- I left the stale untracked `.feedback/channel/to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md` untouched.
