# Subject-Parser Held-Out — Preliminary Scoring

- **Status:** FINAL — adjudicated by Fernando 2026-06-22 (H7 → (b), H14 → (a)). Scored by Claude.
- **Inputs:** Expected (`…held-out.md`) vs. Actual (`…held-out.actuals.md`, frozen cold run).

## Per-phrase

| id  | match | category | note                                                                                                                                                  |
| --- | ----- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| H1  | ✓     | **(a)**  | ordinal+state+relation composition — full match                                                                                                       |
| H2  | ✓     | **(a)**  | quantifier+term-head+state+by-relation — match (`selected` also listed as modifier, harmless)                                                         |
| H3  | ✓     | **(a)**  | relative clause "that is empty" handled via token-presence; ambiguity diag fired                                                                      |
| H4  | ✓     | **(a)**  | plural + generic relation target stayed generic                                                                                                       |
| H5  | ✓     | **(a)**  | possessive + plural + state all converged                                                                                                             |
| H6  | ✗     | **(b)**  | `Service Fee` unknown → became `Component`. Adding the term to the glossary likely fixes it (longest-alias would pick "service fee" over "component") |
| H7  | ✗     | **(b)**  | `Bad Weather Surcharge` → implicit. Adjudicated **vocab gap**: if the glossary has the term, the parser should bind it, not silently degrade          |
| H8  | ✗     | **(b)**  | `disabled` state silently dropped; head (Priority Fee) correct. Add to state list                                                                     |
| H9  | ✓     | **(a)**  | correct output (`many` via plural `slots`; `all` not understood but result right — fragile on singular)                                               |
| H10 | ✗     | **(c)**  | **NEGATION INVERTED** — "No empty slot" → positive empty slot + ambiguity. Silent semantic inversion (see safety note)                                |
| H11 | ✗     | **(b)**  | `second` ordinal + `distance interval` term unknown → implicit head. Add ordinal + term                                                               |
| H12 | ✗     | **(c)**  | conjunction unsupported — second subject ("and the Zero Component") dropped                                                                           |
| H13 | ✗     | **(c)**  | comparative + nested possessive — garbled (possessive-finder grabbed wrong `'s`)                                                                      |
| H14 | ✓     | **(a)**  | adjudicated **pass**: a bare definite singular is valid anaphoric; no warning required unless multiple candidates are in scope                        |
| H15 | ✗     | **(c)**  | `<Term> + slot` where Term≠component — Priority Fee dropped, head became implicit slot                                                                |

## Preliminary breakdown

- **(a) correct:** H1, H2, H3, H4, H5, H9, H14 = **7**
- **(b) new vocabulary (data-expandable):** H6, H7, H8, H11 = **4**
- **(c) unsupported grammar shape:** H10, H12, H13, H15 = **4**
- **(d):** none = **0**

`(a)+(b) = 11/15` viable-or-expandable · `(c) = 4/15` structural tail.

## Feasibility read

**Core grammar generalizes — strong signal.** Group A (5/5) used _new combinations_ of known vocab
(ordinal+state+relation, relative clause, plural, possessive) the parser wasn't built for, and they
all parsed correctly. So the compositional structure is genuine, not memorized.

**Vocab gaps are just data.** Every (b) failure (Service Fee, Bad Weather Surcharge, disabled,
second) is fixed by adding a term/state/ordinal to a list — expandable, not structural.

**The structural tail is real and specific.** Four constructs the small rule set does _not_ handle:
**conjunction** (H12), **negative existential "no"** (H10), **comparative** (H13), and
**`<Term> + slot`** (H15). These need new grammar rules, not data.

**Caveat — the set was adversarially loaded.** I deliberately included those four hard shapes, so
4/15 structural failures is _not_ a real-world failure rate. The real question is **how frequent
conjunction / negation / comparative / non-component-`<Term> slot` are in actual DPS subject
phrases.** Rare → constrain them. Common → bigger problem.

**Safety finding (the important one): H10 fails _silently and wrong_.** "No empty slot" became "an
empty slot (ambiguous)" — meaning inverted, no diagnostic. That is worse than failing loud; it would
produce a backwards test. **Fail-loud must extend to unrecognized negation: never silently assume
positive polarity.**

## Strategic conclusion (for discussion)

This maps cleanly onto the control-flow decision: **a controlled-NL boundary for subjects too.**
Support the core grammar (which generalizes; vocab is data), and for the unsupported tail
(conjunction, negation, comparative, `<Term> slot`) **constrain authoring + fail loud**, rather than
trying to parse arbitrary noun phrases. Not "feasible/infeasible" — **the core is deterministically
feasible; the tail is controlled-NL or advisory.**
