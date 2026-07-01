# #86 gate cleanfix done

Commit: `6988052` (`Clean up benepar imperative gate`)
Issue: #86

## What changed

- Added the Rule-2 copular guard to the leading-POS override gate: reject promotion when the clause root is a non-verbal predicate (`ADJ`/`NOUN`/`PRON`/`PROPN`) with a `cop` dependent. This is closed-class/deprel-driven; no word list.
- Re-ran natural prevalence with `--leading-pos-override benepar-preterminal` on the same 2,880-sentence GUM sample (`samplePerGenre: 192`).
- Changed the gated bakeoff over-fire metric to diff against the gold tree when gold AST is available, instead of engine-vs-engine root drift.
- Added a v1 fusion safety guard for promoted imperatives whose full-sentence constituency label remains `NP`: the phrase now gets `confidence: 0.5` plus diagnostic `constituency-promoted-imperative-np`. Full re-projection remains deferred.

Deferred holes were not patched: of-only generalization and UI-label classes remain for the rebuilt canary/positive controls.

## Targeted probes

- `Peace be with you.` now abstains with `copular-nonverbal-root`.
- `Open Components.` still promotes, but the fused full-sentence `NP` phrase is flagged with `constituency-promoted-imperative-np` at lowered confidence.
- `Pinch of salt` still abstains with `nominal-of-pp-sole-complement`.

## Bakeoff metrics

Artifact: `prose-ast/04-any-english/results/imperative-arbiter-bakeoff.json`
Tree artifact: `prose-ast/04-any-english/results/imperative-benepar-gate-reparsed-trees.json`

- OOD residual: `15/182` before -> `1/182` after for benepar-preterminal.
- OOD fixes: benepar-preterminal `14`; spaCy Variant B `12`.
- 828 canary feature/tree over-fire: `0/828`.
- non-GUM smoke feature/tree over-fire: `0/37`.
- adversarial declarative promotions: `0/3`.
- gate rejections: `5` total (`Please`, `Pinch of salt`, `Don’t skip it.`, `Do not submit the form.`, `Rest assured, it works.`).

## Natural prevalence

Artifact: `prose-ast/04-any-english/results/imperative-natural-prevalence.json`

- Run mode: `benepar-preterminal`.
- Sample: `2,880` sentences, `192` per genre.
- Determinism: byte-identical x2.
- Promotions: `3/2880` (`0.104%`), all gold-contradicted.
- Gold-confirmed useful promotions: `0/2880`.
- Feature/tree over-fire proxy: `3/2880`.
- Instructional `whow`: `0/192` promotions.
- Leading lemmas in promoted natural cases: `extract`, `holt`, `respect`.

Self red-team caveat recorded in the artifact: promotion/disagreement is an imperfect proxy; this bounds rather than pins natural prevalence. The GUM prevalence sample has UD root/features, not a gold PTB constituency tree, so its tree-overfire field is a UD-root/features safety signal rather than a constituency adjudication.

## Gate

- `pnpm check` green.
- Engine remains gold-blind; evaluators/scripts are the gold consumers.
- Leading-POS override remains gated/default-off.
