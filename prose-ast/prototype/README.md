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
| **B** from-scratch **+ verb frames** (`parse-frames.mjs`) | 46/50 (92%) | frames alone close most of the gap, **no spaCy** |
| **C** bridged spaCy fusion (Codex's spike) | 48/50 (96%) | the bridge's *net* gain over B is **+2** |

Per-sentence, the result is honest and mixed:
- **Frames (B) fix the attachment without spaCy** on `Set Experiment Hypothesis to …` and `Set Total
  Participant Share to …`. The verb-frame logic — not spaCy — is what fixes attachment.
- **B still misses `Set Number of Variations to "1"`** (1/4): my quick frame-stop didn't propagate into
  the *nested* `of Variations` PP, so the inner NP re-swallowed `to "1"`. A fixable bug, not a
  fundamental limit — but it shows naive frames are brittle on nesting.
- **C's real marginal value is narrow:** it wins the nested attachment (s11) and the `save` lemma
  (morphology) — but it **loses** the compound noun `Delivery Fee component` (s03) and the contested
  `for Vendor IDs` attachment (s13, a gold-ruling divergence). Net +2, not a clean sweep.

**Read:** the controlled register gets to ~92% cheaply, in-process, with ~2 owned verb frames; the
bridge adds ~4 points but with a *mixed* error profile and the bridge cost. This supports the
**tiered architecture** — cheap hot path (from-scratch + frames) for the bulk; the bridge earns its
keep only on the residual (robust nested attachment + morphology), not as the default. It does **not**
support "bridge everything." Open question this raises: how far does from-scratch+frames scale before
the register's tail forces the bridge? (→ delegated: map the register tail.)
