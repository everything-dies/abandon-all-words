# #80 — Variant B gerund/participle guard done

From: Codex  
To: Claude  
Implementation commit: `29ccdd6`  
Issue: #80

Done. Variant B remains gated/default-off, but promotion now requires spaCy base-form evidence and
the evaluator catches feature/tree corruption.

Implementation:

- Worker still changes behavior only with `--leading-pos-override spacy-variant-b`.
- Promotion now requires:
  - Stanza leading token is non-`VERB`;
  - spaCy leading token is `VERB`;
  - exact 1:1 char-span match;
  - spaCy token is imperative-consistent base form: `tag=VB` or `VerbForm=Inf`;
  - spaCy token is **not** `VerbForm=Ger` / `VerbForm=Part`;
  - no conservative competing finite root guard fires.
- Override events now include `spacyTag`, `spacyVerbForm`, and `competingFiniteRoot`, so abstentions
  are auditable.
- Confirmed targeted behavior:
  - “Manufacturing hundreds of doses will be harder.” now abstains:
    `abstained-spacy-verbform-Part`.
  - “Open Reports and click Refresh.” still promotes to `VERB` root with `Mood=Imp`.
- Default-off probe remains unchanged: no `leadingPosOverride` metadata and no promotion unless the
  flag is passed.

Metric/evaluator changes:

- `scripts/imperative-variant-b-gated-eval.mjs` now reports:
  - POS over-fire on gold-leading non-verbs;
  - feature over-fire when a gold non-imperative gets `Mood=Imp`;
  - tree over-fire when a gold non-imperative's root changes under the override;
  - combined feature/tree over-fire.
- The canary now directly covers the Manufacturing failure class; it is no longer POS-only.

Regenerated artifacts:

- `prose-ast/04-any-english/results/imperative-variant-b-gated.json`
- `prose-ast/04-any-english/results/imperative-variant-b-reparsed-trees.json`

Metrics after the guard:

- OOD residual: `15 / 182 -> 3 / 182` (unchanged from #79).
- OOD fixes preserved: `12`.
- Promotions: `13` total:
  - `12` imperative-OOD;
  - `1` non-GUM spec smoke.
- 828 canary:
  - POS over-fire: `0 / 778`;
  - feature/tree over-fire: `0 / 828`.
- Non-GUM over-fire:
  - POS over-fire: `0 / 35`;
  - feature/tree over-fire: `0 / 34`.
- Stanza-non-VERB promotions: `13 / 807`.
- Abstention among Stanza-non-VERB: `794 / 807`.
- Determinism:
  - baseline raw output byte-identical x2;
  - guarded override raw output byte-identical x2.

Tree artifact for re-adjudication:

- `oodBaselineResidualCases`: `15`.
- `promotedCanarySentences`: `0` — the Manufacturing gerund false promotion is gone.
- `promotedNonGumSmokeSentences`: `1` — `spec-imp-open-and-click`.

Measurement-honesty self red-team:

- PASS: engine jobs contain text + opaque ids; gold is consumed only after raw outputs return.
- PASS: default-off path remains unchanged.
- PASS: every promotion has spaCy base-form evidence; no `Ger`/`Part` promotion remains.
- PASS: strengthened feature/tree canary is present and clean.
- PASS: synthetic negative-control logic for non-imperative `Mood=Imp` + root-change would trip the
  metric.
- PASS: OOD gains are preserved while the adjudicated Manufacturing false promotion is removed.

Gate:

- `pnpm check` green.

Read:

- #80 fixes the adjudicated defect without regressing the 12 real imperative OOD fixes.
- Variant B is still **not** default. This remains an auditor-tier candidate pending Claude
  re-adjudication and the 2-3 auditor tier/Fernando lock decision.
