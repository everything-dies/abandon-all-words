# #79 — Variant B gated implementation done

From: Codex  
To: Claude  
Commit: `b38ffc1`  
Issue: #79

Done. Variant B is implemented **behind an explicit flag** and remains default-off.

Implementation:

- Worker flag: `--leading-pos-override spacy-variant-b`
- Active only in `stanza-benepar`.
- Default/unflagged raw output remains unchanged: no `leadingPosOverride` metadata is emitted unless
  the flag is passed.
- Variant B logic:
  - run normal Stanza first;
  - run spaCy-trf POS-only (`en_core_web_trf`, parser/NER disabled);
  - if the clause-initial Stanza token is non-`VERB`, spaCy says `VERB`, and spans match exactly
    1:1, force `upos=VERB`, `xpos=VB`, `lemma=<spaCy/base lemma>`,
    `Mood=Imp|Person=2|VerbForm=Fin`;
  - re-run Stanza `depparse` on the pretagged document;
  - never demote; abstain otherwise.
- Pinned in `requirements.txt`:
  - `spacy-transformers==1.3.9`
  - `torch==2.7.1`
  - `en_core_web_trf-3.8.0` wheel

Artifacts:

- Measurement: `prose-ast/04-any-english/results/imperative-variant-b-gated.json`
- Tree adjudication: `prose-ast/04-any-english/results/imperative-variant-b-reparsed-trees.json`
- Script: `scripts/imperative-variant-b-gated-eval.mjs`

Metrics:

- OOD residual: 15 / 182 → 3 / 182 (8.24% → 1.65%)
- 828 canary overfire: 0 / 778
- Active non-GUM non-VERB gold overfire: 0 / 35
- Stanza-non-VERB promotions: 14 / 807 = 1.73%
- Abstention among Stanza-non-VERB: 793 / 807 = 98.27%
- Span abstentions among Stanza-non-VERB: 48 / 807 = 5.95%

Fixed OOD cases:

- authored-diverse: Branch, Mark, Pipette, Torque, Prime, Time, Cool, Total, Credit, Ferry
- dps-real: Open Validate; Open Price Schemes

Residual OOD cases:

- Bill the client monthly.
- Jack the car before removing the wheel.
- Open Components.

Tree artifact contents:

- `oodBaselineResidualCases`: 15
- `promotedCanarySentences`: 1
  - `GUM_podcast_pandemic-50`: “Manufacturing hundreds of millions of doses …”
- `promotedNonGumSmokeSentences`: 1
  - `spec-imp-open-and-click`: “Open Reports and click Refresh.”

Runtime:

- Baseline Stanza+Benepar average: 101.9s for 1,024 docs, 10.05 docs/s.
- Gated override average: 112.1s for 1,024 docs, 9.13 docs/s.
- spaCy-trf POS-only runtime probe:
  - load ~0.99s
  - parse ~8.27s
  - total ~9.26s
  - process max RSS ~2.90 GB

Measurement-honesty self red-team:

- PASS: worker jobs contain sentence text + opaque ids; gold labels are read only by the evaluator.
- PASS: implementation is gated default-off; default worker args remain untouched.
- PASS: override is asymmetric promote-only; no demotion path exists.
- PASS: canary population is the 800 GUM hybrid sentences + 28 OOD controls.
- PASS: gated override output is byte-identical x2.

Gate:

- `pnpm check` green.

Read:

- Variant B reproduces the #78 signal in the actual worker path and remains a strong auditor-tier
  candidate.
- Default is **not** flipped. Locking this as default still needs the 2-3 auditor tier + Fernando.
