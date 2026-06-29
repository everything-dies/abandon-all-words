# Prototype — deterministic deep AST over the AAW register (throwaway)

**Throwaway spike.** The keeper is [`parse.mjs`](parse.mjs) (a pure `parse(sentence) -> ASTNode`);
[`cli.mjs`](cli.mjs) is a disposable shell.

## The question

Can a **deterministic, in-process** parser (no ML models, no bridges, ~300 lines of TS-ish JS) turn
an AAW Human Spec statement into a **deep, typed, attribute-rich, span-anchored AST** — HTML/XML-like,
with typed edges between nodes — that **visibly beats the current keyword-tagger baseline**? I.e. is
the "cheap deterministic hot path" of the [architecture](../02-foundations/architecture-and-precision.md)
real?

## Run it

```bash
npm run build                          # once, so the baseline column can load from dist/
node prose-ast/prototype/cli.mjs       # interactive: [n]ext [p]rev [0-9] jump, or type your own sentence
node prose-ast/prototype/cli.mjs --all # print every register sentence's AST and exit
```

## Verdict — feasible, with one sharp bottleneck

**YES, it's feasible, and the gap over the baseline is large.** On all 15 register sentences the
prototype recovers structure the baseline drops entirely:

- **mood → mode** as an attribute (`illocution: act` vs `assert`) — the missing third-kind signal.
- **polarity** (`no` → `negative`), **naming** (`named "X"` → modifier + `QuotedValue`, *no* more
  double-counting), **determiners**, **anaphora** (`the` → `reference: anaphoric`), **guards**
  (`if needed`), **modality** (`expected → succeed`), **focus** (`as` → a `focus` edge), gerund
  subjects, and existence/appear/contain predicates.
- **span anchors on every node** and **typed edges** (`subject`/`object`/`focus`/`target`/
  `determiner`/`head`/`naming`/`guard`/…). Depth reaches 7 on recursive PPs.

Compare sentence 8, where the baseline found *nothing actionable*:

```
Baseline:  operations: —   terms: Experiment Objective   values: Conversion
Prototype: ImperativeClause(verb=select)
             object: QuotedValue value="Conversion"
             focus:  PP(as) → NounPhrase(reference=anaphoric) → Noun "Experiment Objective"
```

### The bottleneck to spotlight: PP-attachment / argument-vs-adjunct

The prototype also makes the **#1 hard problem vivid** — and it's the classic one. A greedy noun
phrase swallows prepositional phrases that actually belong to the **verb**:

- `Set Number of Variations to "1"` parses **deep but WRONG**: `to "1"` and `of Variations` both nest
  under `Number` as modifiers (depth 7), instead of `to "1"` being **`set`'s value/target**.
- `Set Experiment Hypothesis to "…"` — same: the `to`-PP is absorbed as a noun modifier rather than
  the verb's target.

**This is the key finding:** *depth is not correctness.* A confidently-deep-but-wrong tree is exactly
the failure mode the precision gate must catch. The fix is **verb subcategorization frames** (the
lexical layer — VerbNet/PropBank-style): `set` is `set ⟨field⟩ to ⟨value⟩`, which tells the object NP
to **stop** before the verb's `to`-argument. That validates two doc claims at once — the lexical
layer (foundations §C) is load-bearing, and **precision must be *measured*, not eyeballed**.

Minor finds: naive lemmatization (`Saving → "sav"`) needs a real morphology step; `Select Zone "Zone
A"` exposes label-vs-value ambiguity.

## Next (the validated increment to delegate)

1. **Verb-frame-driven argument structure** — a small lexicon of subcategorization frames so
   arguments vs adjuncts attach correctly (kills the PP-attachment bug).
2. **A gold/precision harness** — hand-label these 15 sentences' expected trees and score the parser,
   so "deep AND correct" is a number, not a vibe (the regression target from `01-current-state`).

Both are cleanly specifiable for Codex to implement; the AST schema/vocabulary stays owned here.

## Isolation experiment (2026-06-24) — frames vs the bridge

`isolation.mjs` scores three parsers against the **one ratified gold** (`gold.json`), so the only
variable is the parser:

| parser | score | what it shows |
|---|---|---|
| **A** from-scratch (`parse.mjs`) | 40/50 (80%) | baseline |
| **B** from-scratch **+ verb frames** (`parse-frames.mjs`) | 49/50 (**98%**) | frames alone, **no spaCy** — **beats the bridge** on the register |
| **C** bridged spaCy fusion (Codex's spike) | 48/50 (96%) | net **−2** vs B here; its only unique win is the lemma |

Per-sentence:
- **Frames (B) fix every `Set … to …` attachment** — including the nested `Set Number of Variations
  to "1"`, once the frame-stop propagates into the inner `of Variations` PP. The attachment fix is
  **owned verb-frame logic, not spaCy**. (First pass scored B at 92% with a non-propagating
  frame-stop; fixing that recursion took B to 98% — *measure, don't assert*.)
- **B's only remaining miss is the `save` lemma** (s02) — pure morphology.
- **C (spaCy) trails B here:** it matches on attachment, *uniquely* wins only the lemma, but **loses**
  the compound noun `Delivery Fee component` (s03) and the contested `for Vendor IDs` attachment (s13).

**Read:** on the controlled register, an in-process from-scratch parser with ~2 verb frames reaches
**98% and beats the bridged spaCy pipeline (96%)** — its sole gap is lemmatization. For in-register
input the bridge does **not** earn its keep; its role narrows to (a) the residual constructions
*outside* the frame set (→ Codex is mapping the tail) and (b) morphology, which a tiny in-process
lemmatizer could cover without a full parser bridge. A sharper conclusion than "bridge everything":
**frames + a lemmatizer may be the entire hot path.** Caveat: 15 sentences on one gold — the tail map
is what tells us whether frames *scale*.

### Volume check (`volume.mjs`, 240 generated sentences)

15 curated sentences is too thin to claim "frames beat the bridge." `volume.mjs` generates a larger,
structurally-varied corpus *within the register* (same known verbs; far more variety in **nesting
depth, determiners, multiword nouns**) with **template-derived gold** — ground truth from the
generator, never from a parser, so it's not biased toward A, B, or C.

| parser | score (240 sentences) |
|---|---|
| A from-scratch | 532/586 (91%) |
| **B from-scratch + frames** | **586/586 (100%)** |
| C bridged spaCy fusion | 573/586 (98%) |

The conclusion **holds and strengthens**: B generalizes across the structural variety with no
regressions; A's only systematic failure stays the `set … to` attachment; C trails at 98% (a fusion
bug on positive existentials, `There is a X named Y` — surfaced *by* the volume run). **What this does
and does not prove:** it confirms frames are *robust across structural variety of the register's
**known** constructions* (they did not overfit the 15) — it does **not** test the register's **tail**
(constructions *outside* these templates: new verbs, new clause types). That lexical/construction
coverage is exactly Codex's register-tail map. **Volume within the known register: conclusion holds.
Volume of the unknown tail: still open.**

### Tail: does the bridge actually help? (`tail-c.mjs`, measured)

Codex's register-tail map (`.lab/spikes/prose-ast-register-tail/`) found the cheap path plateaus at
**68%** on a broader 92-probe tail (A = B — frames don't help, since the failures aren't attachment),
and concluded "the heavy tier earns its keep." But it **never scored the bridge on the tail.**
`tail-c.mjs` does, with the same fact scoring:

| parser | tail score |
|---|---|
| A from-scratch | 63/92 (68%) |
| B from-scratch + frames | 63/92 (68%) |
| **C bridged spaCy fusion** | **66/92 (72%)** |

**The bridge barely helps: +4 points, and it fails the same hard constructions** — conditionals
**0%** (A/B/C), multi-clause **44%** (A/B/C), value-lists **60%** (A/B/C). C's only gains are narrow:
temporal adverbials (63→75%) and table-row phrasing (63→88%). The reason: the tail failures need
**new schema node types + parsing logic** (`ConditionalClause`, clause segmentation, value-list
handling) that *neither* the cheap parser *nor* the current fusion provides. **The tail is a
coverage/modeling problem** — required whether you extend cheap rules or use the bridge — **not an
ML-tier justification.** (Fair caveat: spaCy's *raw* dependency parse carries clause-segmentation
evidence a *future* fusion could exploit for multi-clause/conditionals — but that's unrealized and
needs the same owned modeling work.)

**So the decisive next experiment is the opposite of "adopt the heavy tier":** extend the owned cheap
grammar with the tail constructions (conditionals, multi-clause segmentation, value-lists, copular/
passive predicates, negation variants — mostly deterministic rules) and re-measure. Whatever *resists*
cheap rules is the genuine, narrow heavy-tier residual.

### Can cheap rules cover the tail? (`tail-d.mjs`, measured)

`parse-extended.mjs` (D) adds **three** deterministic constructions (conditionals, multi-clause
segmentation, value-lists) — no ML, no bridge. On the same 92-probe tail:

| parser | tail score |
|---|---|
| A from-scratch | 68% |
| B + frames | 68% |
| C bridged spaCy | 72% |
| **D + 3 cheap tail rules** | **82%** |

Three cheap rules take the tail to **82% — 10 points above the bridge** — fully fixing multi-clause
(44→100%) and value-lists (60→100%), partially fixing conditionals (0→33%). The *untouched* groups
(temporal, negation, quantities, passive, table-row) each have similarly cheap fixes, so the remaining
headroom is more owned grammar, not ML.

### Conclusion of the prototype arc (evidence-backed)

An **owned deterministic grammar** (from-scratch + verb frames + construction rules) is the engine:
it beats the bridge on the **core register** (98–100% vs 96%) *and* on the **tail** (82%+ vs 72%),
while staying in-process, fast, and fully auditable. The bridge's only genuine niche is **morphology**
(lemmas), which a tiny in-process lemmatizer covers — *not* a reason to ship a parser bridge. The deep
typed AST is feasible, and the right engine for it is the cheap owned one. Next step is no longer a
prototype question — it's promoting this into a real, tested grammar in `src/` (schema + parser +
ratified gold), construction by construction.
