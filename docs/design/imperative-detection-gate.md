# Design: imperative-detection gate (precision layer for the leading-POS override)

- **Status:** Historical design, implemented only as a default-off flag. The default-flip goal was
  dropped per #88 after the architecture review/probe arc; keep this document as the design record
  for the retained flag, not as a shipping plan.
- **Owner:** Fernando ratifies (precision-contract change). This is the gate that makes the cheap,
  high-recall **benepar** arbiter shippable.

> **Update (2026-07-02):** the gate exists for explicit experiments/debugging, but the parser
> default does not use it. Do not treat the flip criteria below as active acceptance criteria.

## Problem

The leading-POS override promotes a clause-initial token Stanza mis-tagged (non-VERB) to an
imperative `VERB`. The **benepar-preterminal** arbiter (#82) has the best recall (14/15 OOD fixes,
incl. the 3 `Bill`/`Jack`/`Open Components` cases spaCy misses) and is **free** (already loaded) —
but it over-fires on 2 real GUM fragments. spaCy Variant B has 0 over-fire but misses 3 and costs an
always-on 2.9 GB. Goal: a **precision gate** that keeps benepar's recall while eliminating its
over-fires — with no new model.

## The over-fires it must defeat (grounded, from `results/imperative-arbiter-bakeoff.json`)

| Sentence                                 | Stanza tag (correct) | benepar | Why it's not imperative                                |
| ---------------------------------------- | -------------------- | ------- | ------------------------------------------------------ |
| `Please ….` (`GUM_letter_marcie3-21`)    | **INTJ**             | VB      | politeness marker; bare fragment, no VP                |
| `Pinch of salt` (`GUM_whow_cupcakes-27`) | **NOUN**             | VB      | `[a] pinch **of** salt` — noun + _of_-PP, no object    |
| `Rest assured, it works.` (audit)        | (VB-ambiguous)       | VB      | declarative; finite root `works` is the main predicate |

## The gate — reject a candidate promotion if ANY holds

1. **Not a noun-class ambiguity.** Stanza's original tag ∉ `{NOUN, PROPN, ADJ}`. The target error is
   **noun/adjective-ambiguous verbs**; interjections, determiners, etc. are out of scope. → drops
   `Please` (INTJ). _Agnostic:_ POS-class test, no word list. _Recall-safe:_ all 14 benepar fixes
   are `NOUN`/`PROPN`/`ADJ`.
2. **Competing finite main-clause predicate.** A finite indicative/tensed verb is the clause's main
   root that the leading token would have to displace (the fixed #81 guard). → drops
   `Rest assured, it works.` _Extension to watch:_ finite verb in a **complement** clause
   (`Suppose the file exists`) — but Stanza tags those leads `VERB`, so the override never fires;
   treat as out-of-trigger, not a gate case.
3. **Nominal-complement signature.** The leading token's immediate complement is an _of_-PP /
   partitive with **no direct object** — the `X of Y` noun construction. → drops `Pinch of salt`,
   `Table of contents`, `Dash of pepper`. _Agnostic:_ `of` is a closed-class function word
   (enumerable); the diagnostic is the construction (partitive PP as sole complement), not the noun.

Otherwise: promote (set `Mood=Imp|Person=2|VerbForm=Fin` + base lemma, pretagged re-parse).

## What it predicts

`benepar + gate` → **1/182 residual** (14 fixes preserved; only `Open Price Schemes` remains, a
spaCy-only fix), **0 over-fire** (rules 1 + 3 drop `Please`/`Pinch`; rule 2 drops the declaratives),
**free** (no spaCy-trf). That would **meet the pre-registered flip criteria** — pending volume
validation + re-audit. This is a hypothesis to validate, not a settled result.

## Validation plan (before any default flip)

- **Adversarial canary at volume** (my gold work): hundreds of non-imperatives across the danger
  classes — INTJ leads, `X of Y` partitives, base-form declaratives, hortatives, gerund/participle
  fronts, headlines — each labelled, so over-fire is measured against **gold trees** (not
  engine-vs-engine).
- Re-measure `benepar + gate` OOD residual + over-fire on that canary; confirm 1/182 & 0.
- **Top-tier 2–3-auditor re-audit** + Fernando's lock.

## Written red-team pass (2026-07-01, before implementation)

Tried to break the three rules against the data:

- **Rule 1 verified recall-safe.** All 14 benepar OOD fixes have Stanza leading tags in
  `{NOUN, PROPN, ADJ}` (PROPN: Bill/Jack/Mark; ADJ: Open/Prime/Cool/Total; NOUN:
  Branch/Pipette/Torque/Time/Credit/Ferry). Restricting to those loses no recall; `Please` (INTJ) is
  correctly excluded. _Residual edge:_ an imperative whose verb Stanza mistags as INTJ/ADV would be
  missed — rare (not the noun-ambiguous target).
- **Rule 3's "sole complement" qualifier is load-bearing and correct.** The OOD gold's `of`-phrases
  (`Open the Ops Portal … of interest`, `Select the country of interest`) do **not** trigger rule 3
  — the verb has a direct object and the `of`-PP is nested. _Residual edge:_ a phrasal-of imperative
  with a noun-ambiguous verb mistagged as a noun (`Dispose of the waste` shape) would be wrongly
  rejected — but the trigger (Stanza mistagging a non-noun-ambiguous verb) is rare. Flag for the
  canary to measure.
- **Rule 2 is conservative (root-only).** It rejects only when the finite verb is the actual root,
  so it will **not** over-reject imperatives with subordinate finite verbs
  (`Open the door before it closes` promotes). Safe.

Net: no rule changed; two low-risk residual edges flagged for empirical measurement on the canary.

## Open questions / residual edges

1. **`Open Price Schemes`** — the 1 residual benepar misses. Accept it, or add spaCy only as a
   tie-break for the residual (reintroduces cost)? Recommend: accept 1/182.
2. **Hortative `Let's`/`Let me`** — Stanza already tags `Let` VERB, so the override doesn't fire;
   the `Person` convention is a separate labelling question, not this gate's job.
3. **Gate's home** — recommend a **general, domain-agnostic imperative-construction check**
   (reusable), invoked by the override, rather than an override-only hack.

## Pre-registered flip acceptance criteria (Fernando to sign off)

Flip `benepar + gate` to default only if, gold-blind: residual ≤ 1/182; **0** feature/tree over-fire
on the adversarial canary at volume (vs gold trees); UPOS/LAS/`amod` on the broad gold within Δ ≤
0.3%; byte-identical ×2; golds + flip pass the 2–3-auditor tier. (Cost ≈ 0 for benepar+gate →
prevalence is not a gate; it re-enters only if we fall back to spaCy.)
