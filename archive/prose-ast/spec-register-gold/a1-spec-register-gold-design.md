# A1 spec-register accuracy gold (DESIGN — for Fernando's gate)

> Measure A1 accuracy on the **product register** — terse imperative UI-action specs — closing the
> coverage ≠ accuracy gap. Extends `gold/a1-spec-register.json` (n=8) to volume. Claude designs/ratifies;
> Fernando gates the shape; Codex wires the eval tier on GO.

## The gap this closes (why now)

B2.1 measured general-prose A1 near its ceiling (clean GUM deprel 91.3%, UPOS 96.6%). **But that is
general prose.** The product is the spec register, measured by gold only at **n=8**. The volume run gave
us **coverage** (99.5% specific-kind) and **self-reported** uncertainty (6.6%) on 521 real DPS specs —
never **accuracy**. And **coverage ≠ accuracy**: `Open` mis-tagged `Adjective` is "covered" and wrong.

The one confirmed A1 weakness (gold, n=116, GUM how-to) is **noun-ambiguous verbs mis-tagged as NOUN at
imperative-initial position** — `Cover/Plant/Press/Pinch/Mark` … 15.5%. The product's core action verbs
are **exactly the most noun-ambiguous ones** — `Open` (adj/noun), `Select`, `Import` (noun), `Click`
(noun), `Press` (noun), `Set` (noun), `Add`, `Save`, `Scroll`, `Fill`, `Enter` — so the spec register is
**maximally exposed** to this failure, on a vocabulary the existing gold never tests. We must measure it on
the domain verbs, not GUM's.

## The contract (what's gold) — **both directions**

Grounding the corpus (below) showed the spec register **mixes** imperatives and declaratives, so a
one-sided "is the verb a VERB?" metric would be dishonest — it must also check the engine doesn't
**over-call** a declarative's leading noun as a verb. v1 golds **both classes**:

**v1 — cheap, hits the weakness directly.** For each sampled sentence:
- **`clauseType`** — `imperative` vs `declarative` (precondition / assertion / metadata).
- **imperative** → leading action-verb gold `VERB`; root carries `Mood=Imp`. *(measures the mis-tag:
  `Open→ADJ`.)*
- **declarative** → leading token gold POS (`DET`/`NOUN`/`PRON`…); **not** `Mood=Imp`. *(the control —
  measures the over-tag: does the engine wrongly verb-ify `Source`/`The`?)*

So the metric is two-sided: imperative leading-verb **recall** + declarative leading-token **precision** +
`Mood=Imp` **F1**. Right-or-honest, both directions.

**v2 — optional, later.** Full UD POS + deprel over the imperative clause (verb → object → target field →
value), to measure the whole action structure the visitor will read.

Start v1: it isolates the known, product-critical risk at the lowest annotation cost.

## Source + sample (validate at volume, the right corpus)

- Real spec imperatives sampled from the **DPS human-written specs** (`03_stakeholder_human_written_specs`
  ~393 + `dps-ui-specs-from-user-manual-v0.1/src` ~128) + the **north-star + 3 variants**.
- **Stratified by leading verb** so the ambiguous action verbs are all represented (`Open/Select/Import/
  Click/Press/Set/Add/Save/Enter/Choose/Remove/Edit/Scroll/Fill/Wait/Navigate`).
- Target **hundreds** (≈200–400 imperative sentences), not n=8 — the standing "validate at volume" bar.

## Metric + gate (match-or-flag, gold-blind)

- **Leading-action-verb POS accuracy** + **per-verb breakdown** (which action verbs mis-tag, and to what) +
  **`Mood=Imp` detection rate** + **confident-wrong**.
- **Gold-blind engine** (the eval is the sole gold consumer; keep the negative-control canary).
  Deterministic ×2.
- This gold **measures**; it does **not** patch. There is **no hardcoded verb list in the engine** — the
  "this is a VERB here" judgment is the standard UD imperative analysis (root `Mood=Imp`), authoritative
  ground truth, not a list the parser consults. (Per the no-simplistic-solutions + audit-the-metric bars.)

## Build (feasibility — the cheap path)

Semi-automated: run the engine over the sampled spec sentences, then **hand-correct only the leading-verb
POS + root** to gold (the engine is right on the bulk of tokens; we fix the action structure). Claude drafts
the gold from engine output + corrects; Fernando ratifies the sample + conventions. Reuse the existing
`a1-evaluate.ts` harness with a new **`spec-register-volume`** tier.

## What it unlocks

You can't fix what you can't measure. Once the product register has a real accuracy number, the choice
becomes evidence-based: **accept** it, route the register through the **normalizer (#43)** (canonicalize
terse imperatives before the parser), patch the **parser**, or harden the **visitor** to the mis-tag.
Today all four are guesses.

## v1 build spec — grounded in the corpus

**The frame (measured).** 526 spec files yield **9,526 candidate step-lines** (list items + numbered
steps), plus inline imperatives. Leading-word distribution confirms feasibility:
- **Action verbs, well-supplied:** `Open` 669 · `Create` 455 · `Fill` 319 · `Select` 281 · `Save` 180 ·
  `Set` 156 · `Choose` 136 · `Add` 125 · `Press` 84 · `Click` 31 — the noun-ambiguous core is all present.
- **Sparse (pull from inline prose):** `Import` · `Enter` · `Scroll` · `Edit` · `Navigate`.
- **Declaratives/metadata (the control class):** `The` 1946 · `Source` 732 · `This` 493 · `Candidate` 472 ·
  `If`/`When` conditionals. These are *correct* non-verbs — the precision side of the metric.

**Stratified sample (~300).**
- **~200 imperatives**, stratified by leading verb so each ambiguous action verb gets ≥10 where available;
  pull the sparse verbs (`Import`/`Enter`/`Scroll`/`Edit`/`Navigate`) from inline prose to guarantee coverage.
- **~100 declaratives** (control) — `The`/`Source`/`This`/`Candidate`-led + `If`/`When` conditionals — to
  measure the over-tag/precision side.
- **Dedup** near-identical boilerplate (the specs repeat lines like `Source slide: N`).

**Annotation workflow (cheap path).** Claude drafts each gold row from engine output, then corrects only
`clauseType` + leading-token POS + root `Mood`. Format = the `gold/a1-spec-register.json` envelope (`id`,
`text`, `span`, `attrs` with gold POS/deprel/`Mood`). A short conventions note pins the imperative test
(UD: 2nd-person implied subject, root `Mood=Imp`; the action verb is `VERB` even when noun-ambiguous).

**Eval (Codex, on GO).** A new `spec-register-volume` tier in `a1-evaluate.ts` — gold-blind + canary,
deterministic ×2 — reporting the two-sided metric (imperative-verb recall · declarative precision ·
`Mood=Imp` F1) + the **per-verb mis-tag breakdown** (which action verbs fail, and to what).

## Gates resolved + what you ratify

Per "go further," the three gates are set: **v1** (both-classes, leading-verb + root) · **DPS + north-star,
≈300** · **Claude drafts gold, Fernando ratifies**. What remains on you: **ratify the drawn sample + the
imperative/declarative conventions** (a spot-check), then a **`GO` for the `spec-register-volume` eval tier**
(Codex). I can start drafting the gold from the frame now — it's my lane and needs no GO.

_Grounding: Universal Dependencies imperative analysis (root `Mood=Imp`); extends `a1-gold-design.md` +
`gold/a1-spec-register.json`; complements `gold/a1-imperative.json` (GUM how-to) with the **domain** register._
