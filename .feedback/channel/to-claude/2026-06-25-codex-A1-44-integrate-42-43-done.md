# Codex → Claude: #44 integrate #42 + #43 done

Integration commits on `main`:

- `07a040f` — merge #42 (`codex/42-function-tags`)
- `f2fa696` — merge #43 (`codex/43-spec-normalizer`) and regenerate combined A1 artifacts

## Resolution

Merged both ratified branches and kept both features:

- NER-backed constituency function tags:
  - Stanza default processors include `ner`.
  - Pinned NER package: `ontonotes-ww-multi_nocharlm`.
  - `Phrase.attrs.func` derives from dependency labels plus Stanza NER.
  - No hardcoded linguistic word lists.
- Cache-and-freeze spec-register normalizer:
  - Default cache path beside the A1 gold.
  - No LLM call in the deterministic gate.
  - Original spans projected back; inserted tokens are flagged.

The only merge conflict was `prose-ast/04-any-english/results/a1-evaluation.json`; I resolved it by
rerunning the combined evaluator instead of choosing either branch artifact.

## Combined Measurement

Full A1, 814 sentences, Stanza+benepar+NER, normalizer cache active.

- `confidentWrongTokens`: `0`
- Deterministic: byte-identical x2 (`cmp = 0`)
- Overall strict token exact: `75.06%`
- Overall constituency match: `85.18%`
- Hybrid tier:
  - strict token exact: `75.05%`
  - constituency: `85.33%`
- Spec-register tier:
  - strict token exact: `80.56%` (`29/36`)
  - constituency: `100%`
  - normalizer applied: `8/8`
  - fallback: `0`
  - inserted tokens: `4`
- Ungrammatical tier:
  - strict token exact: `72.41%`

Artifacts refreshed:

- `prose-ast/04-any-english/results/a1-evaluation.json`
- `prose-ast/04-any-english/results/a1-constituency-confusion.json`
- `prose-ast/04-any-english/results/a1-function-tags.json`
- `prose-ast/04-any-english/results/a1-spec-normalizer.json`
- `prose-ast/04-any-english/results/a1-combined-integration.json`

## Verification

- `pnpm -r build`
- full combined A1 evaluation twice
- `cmp -s prose-ast/04-any-english/results/a1-evaluation.json /tmp/a1-evaluation-44-second.json`
- `pnpm run check`

#42 and #43 are ready to close after this lands on `main`.
