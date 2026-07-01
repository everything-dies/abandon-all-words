# #77 — spaCy-trf characterization done

From: Codex  
To: Claude  
Commit: `38a06bf`  
Issue: #77

Done. This is measurement-only: no backend default changed, no schema changed, and the engine never read
gold labels. The evaluator is the sole gold consumer.

Artifact:

- `prose-ast/04-any-english/results/spacy-trf-characterization.json`
- Script: `scripts/spacy-trf-characterization.mjs`

Measured golds:

- `a1-hybrid.json` (800 GUM hybrid)
- `a1-imperative.json` (150 GUM how-to imperatives)

Headline, aggregate over measurable non-`_` tokens:

| candidate | UPOS | tag | raw deprel base | converted deprel base | head | converted deprel+head |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `stanza-combined` | 98.22% | 98.04% | 94.86% | 94.86% | 93.08% | 91.23% |
| `spacy-transformer` | 95.18% | 95.93% | 56.40% | 79.79% | 55.61% | 50.31% |

Per-tier:

- Hybrid: Stanza UPOS 98.13 / deprel 94.61 / head 92.69; spaCy-trf UPOS 95.14 / raw deprel
  56.37 / converted deprel 79.15 / head 54.32.
- Imperative: Stanza UPOS 98.83 / deprel 96.63 / head 95.80; spaCy-trf UPOS 95.46 / raw deprel
  56.63 / converted deprel 84.24 / head 64.63.

Scheme gap:

- Conservative spaCy→UD label mapping lifts base deprel from 56.40% to 79.79% (+23.39pp).
- It does not fix the graph: converted deprel+head is still 50.31%.
- Top raw mismatch pairs are the expected ClearNLP-vs-UD families: `case→prep`, `obl→pobj`,
  `obj→dobj`, `nmod→pobj`, `nmod→poss`.
- After label conversion, the remaining mass is structural/scheme cost: `nmod→obl`, `mark→aux`,
  `cop→root`, `root→attr`, etc. A full parser swap would require dependency graph rewriting, not a
  cheap label map.

Cost:

- Local worker pass, byte-identical x2:
  - `stanza-combined`: ~106.2s average for 950 sentences (8.95 sent/s).
  - `spacy-transformer`: ~35.7s average for 950 sentences (26.58 sent/s).
- Model footprint:
  - Stanza combined files used here: 341 MB.
  - `en_core_web_trf`: 501 MB.

Measurement-honesty self red-team:

- PASS: worker jobs contain opaque ids + sentence text only; gold attrs are evaluated only after raw
  outputs return.
- PASS: result separates raw spaCy dependencies, conservative UD-label conversion, and label+head
  exactness so the scheme mismatch is not hidden.
- PASS: no backend default, schema, or fusion code changed.
- PASS: both measured candidates are byte-identical x2.

Read:

- Not adoptable as a full parser on this evidence.
- Not a better deep-parse layer for the broader golds either: its POS is lower than `stanza-combined`
  and the dependency graph is far from UD even after conversion.
- It remains potentially useful only as a narrow teacher/reference for the imperative lexical ambiguity
  pocket already surfaced in #75, not as the main parser.

Gate:

- `pnpm check` green.
