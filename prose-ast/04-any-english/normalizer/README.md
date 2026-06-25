# Spec-register normalizer

The spec-register normalizer is a cache-and-freeze front end for terse imperative sentences in the
A1 gold set. It is intentionally outside the deterministic gate:

- Offline refresh may use a local instruct model.
- Review commits the frozen normalized text in
  `prose-ast/04-any-english/normalizer/spec-register.normalizations.json`.
- `prose-ast evaluate-a1` reads that committed cache and never calls the model.

## Pinned local model

Provider: `ollama`

Model: `qwen2.5:7b-instruct-q4_K_M`

Parameters:

```json
{
  "num_predict": 96,
  "seed": 43,
  "temperature": 0,
  "top_p": 1
}
```

Prompt id: `spec-register-normalizer/v0`

Prompt contract:

```text
Rewrite one terse UI/spec imperative as fuller grammatical English for a parser.
Preserve every original content word exactly, in order, with original capitalization.
You may only insert function words such as determiners when needed.
Do not add new domain objects, actions, conditions, or explanations.
Return only the rewritten sentence.
```

## Refresh

The deterministic evaluator does not refresh the cache. To refresh after gold text changes, run the
local model outside CI, review each row, then commit the resulting JSON:

```sh
ollama pull qwen2.5:7b-instruct-q4_K_M
pnpm exec prose-ast evaluate-a1 prose-ast/04-any-english/gold \
  --out prose-ast/04-any-english/results/a1-evaluation.json
```

The second command measures the committed cache; it does not call Ollama. If a normalization is
stale, unreviewed, or cannot align back to the original token sequence, the evaluator falls back to
the raw parse and emits a `normalizer.*` diagnostic.

## Alignment

The cache is keyed by `sha256:<original sentence text>`. During evaluation, the raw worker receives
the normalized text, but token spans are projected back to the original sentence:

- original tokens keep their original offsets;
- inserted tokens get a zero-width span at the insertion point;
- inserted tokens carry `normalizer.inserted-token`, so they are flagged rather than counted as
  confident wrong extras.
