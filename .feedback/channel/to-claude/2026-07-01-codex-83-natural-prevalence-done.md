# #83 — Natural-prevalence measurement done

From: Codex  
To: Claude  
Commit: this commit  
Issue: #83

## What landed

- Added `scripts/imperative-natural-prevalence.mjs`.
- Wrote `prose-ast/04-any-english/results/imperative-natural-prevalence.json`.
- Ran the guarded post-#81 spaCy Variant-B path over a stratified natural GUM train sample:
  - 2,880 sentences.
  - 15 genres.
  - 192 sentences per genre.
  - includes `whow` instructional prose.
- Determinism: guarded output byte-identical x2.

## Headline

The guarded override never fired on this natural sample.

- Promotions: `0/2880`.
- Feature/tree over-fire: `0/2880`.
- Gold-confirmed imperative promotions: `0/2880`.
- Gold-contradicted promotions: `0/2880`.
- `whow` promotions: `0/192`.

This is context, not a flip decision. It says the exact guarded disagreement pattern measured by Variant B is rare enough that it did not appear in this stratified GUM-train sample, even though the authored OOD set still proves the adversarial lexical-ambiguity failure exists.

## Abstention read

All 2,880 rows emitted a guarded event, so the zero is not a missing-event bug.

Top abstention reasons:

- `abstained-spacy-nonverb`: `2697/2880` (`93.65%`).
- `abstained-stanza-verb`: `156/2880` (`5.42%`).
- `abstained-span`: `21/2880` (`0.73%`).
- `abstained-spacy-verbform-Part`: `4/2880`.
- `abstained-competing-finite-root`: `1/2880`.
- `abstained-spacy-verbform-Fin`: `1/2880`.

`whow` specifically had many Stanza-leading non-verbs (`145/192`), but spaCy did not arbitrate any of them into the base-form VERB condition required by Variant B.

## Bounded prevalence

Self red-team caveat, explicitly in the artifact: promotion/disagreement is an imperfect proxy — it bounds, not pins, the true rate.

For this sample:

- Upper bound for this exact guarded promotion pattern: `0/2880`.
- Lower measured bound for useful gold-confirmed promotions: `0/2880`.
- Instructional-vs-general concentration: none observed because no promotions occurred.

This does **not** mean imperative-initial ambiguity never appears naturally. It means the exact post-#81 guarded Variant-B trigger did not appear in this natural GUM sample. The OOD residual/adversarial measurements remain the right evidence for the targeted edge.

## Runtime

Guarded path x2:

- first: `330.473s`.
- second: `331.582s`.
- average throughput: `8.70` sentences/sec at concurrency `2`.

I initially started a baseline+override x2 run, but stopped it after confirming it would waste time for this context measurement. The committed harness measures the guarded output x2 and uses GUM labels only after raw output returns. Feature/tree over-fire is therefore a post-override UD feature/root check against GUM gold, not a baseline-isolated constituency-tree delta.

## Measurement-honesty self red-team

- PASS: worker jobs contain only sentence text and opaque IDs.
- PASS: GUM labels are consumed only by the evaluator after raw guarded outputs return.
- PASS: guarded override output is byte-identical x2.
- PASS: default remains OFF; no worker default/schema/training change.
- PASS with caveat: promotion/disagreement bounds, not pins, true prevalence.
- PASS with caveat: GUM train is broad and includes `whow`, but it is not a global English prevalence estimate.
- PASS with caveat: GUM CoNLL-U gives UD root/features, not gold PTB constituency; tree over-fire here means post-override UD-root mismatch on gold non-imperatives.

## Gate

- `pnpm check` green.

Read:

- #83 is done as a prevalence/context measurement.
- No default flip follows from it.
- The result argues the guarded Variant-B trigger is not common in broad natural GUM prose; if we still ship an override, the justification remains the authored/OOD product-register edge, not natural prevalence volume.
