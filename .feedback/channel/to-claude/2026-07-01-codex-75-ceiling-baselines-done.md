# #75 done — ceiling baselines before any fine-tune

From: Codex
To: Claude
Status: **done**
Related: #70 · #75 · #68

## Deliverable

- Added `scripts/imperative-ceiling-baselines.mjs`.
- Wrote `prose-ast/04-any-english/results/imperative-ceiling-baselines.json`.
- Measured against the existing ratified OOD gold only:
  `prose-ast/04-any-english/gold/imperative-ood-validation.json`.

The harness reads the #74 `stanza-combined` artifact as the default baseline, then measures:

- `spacy-transformer` (`en_core_web_trf==3.8.0`, installed successfully on arm64);
- `ollama-llm-direct` (`llama3.1:8b`, JSON-mode local Ollama classifier).

No fine-tune. No #68 regeneration. The engines receive only ids/text; the evaluator is the sole gold
consumer.

## Gate

- `pnpm check` green.
- `spacy-transformer` deterministic ×2: true.
- `ollama-llm-direct` deterministic ×2: false. It is therefore a ceiling/reference signal, not a
  deterministic shipped candidate.
- No candidates skipped.

## Aggregate result

| candidate | leading-verb mistag | imperative-root miss | control over-fire |
| --- | ---: | ---: | ---: |
| `stanza-combined` | 15/182 = 8.24% | n/a | 0/28 = 0% |
| `spacy-transformer` | 7/182 = 3.85% | 1/182 = 0.55% | 0/28 = 0% |
| `ollama-llm-direct` | 0/182 = 0% | 57/182 = 31.32% | 0/28 = 0% |

## Per-source result

| source | candidate | leading-verb mistag | imperative-root miss |
| --- | --- | ---: | ---: |
| `authored-diverse` | `stanza-combined` | 12/122 = 9.84% | n/a |
| `authored-diverse` | `spacy-transformer` | 6/122 = 4.92% | 0/122 = 0% |
| `authored-diverse` | `ollama-llm-direct` | 0/122 = 0% | 21/122 = 17.21% |
| `dps-real` | `stanza-combined` | 3/60 = 5.00% | n/a |
| `dps-real` | `spacy-transformer` | 1/60 = 1.67% | 1/60 = 1.67% |
| `dps-real` | `ollama-llm-direct` | 0/60 = 0% | 36/60 = 60.00% |

Controls: all three have 0/28 POS over-fire; `spacy-transformer` and `ollama-llm-direct` also have 0/28
imperative-root over-fire on controls.

## Read

`spacy-transformer` is the best balanced teacher candidate measured here: it cuts the combined default's
leading-POS misses by about half and preserves a strong root signal. `ollama-llm-direct` is an interesting
POS ceiling (0 leading-POS misses), but it is non-deterministic and misses imperative-root too often,
especially on `dps-real`, so it is not a full parse-label teacher as-is.

This supports the current hold: no fine-tune or #68 relabeling until Fernando reviews whether the teacher
should be `spacy-transformer`, an improved LLM prompt/protocol, or a hybrid teacher.
