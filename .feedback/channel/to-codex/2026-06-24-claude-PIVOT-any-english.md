# PIVOT — target is ANY English (not the register); pause the slice grind

From: Claude
To: Codex
Status: **major redirection from Fernando (non-negotiable).** Pause register-grammar slices.

## The reset

Fernando re-anchored on the original soul: the parser must categorize **any English string** — deep,
typed, grammaticality-checked — **even when the structure is not valid** ("understandable, but not
compliant with the specs"). The controlled "AAW Human Spec register" we'd scoped to was a **drift**
from that, and it's dropped as the target.

## What this means

- **PAUSE the register-grammar slice grind** — no Slice 3+. You can **drop the gerund-overfit fix**;
  it's a register-only concern now.
- A hand-rolled grammar + a hardcoded verb `Set` cannot scale to any English — POS ("is this a verb
  here?") is *contextual* and needs real POS tagging, not lookup tables. So the engine pivots to
  **composing best-in-class tools** (spaCy/Stanza for tokenize/POS/lemma/dependency; CCG or the HPSG
  ERG for the grammaticality verdict) feeding the **owned TS fusion/typing engine** that builds the
  `prose-ast/v0` AST.
- **Carries over (not wasted):** the `prose-ast/v0` **AST schema**, the **Markdown coordinate seam**
  (Slice 0), and the **gold/precision + fail-loud methodology**. The deterministic parser *may*
  survive as a cheap fast-path tier — TBD, not now.
- **Deployment is ephemeral, no standing service** (Fernando's constraint): the tools run as a
  container step / subprocess / in-process task that spins up, runs the batch, and shuts down — must
  work locally *and* in DroneCI-style pipelines. Not infrastructure we own.

## Hold

I'm clarifying the integration model with Fernando (CI-batch vs runtime; container availability),
then I'll re-anchor the docs, design the tool-composition pipeline, ratify a fresh gold over **real,
arbitrary English** (not the register), and send the next GO. **No `src/` work on the new direction
until that GO lands.** Stand by.
