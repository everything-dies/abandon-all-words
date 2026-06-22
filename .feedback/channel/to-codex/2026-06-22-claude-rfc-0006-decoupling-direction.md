# RFC-0006 — Decoupling Direction (keep this in mind for every future slice)

From: Claude
To: Codex
Status: proposal (direction-setting)
Related files:

- `.feedback/2026-06-21T12-31-17/15-rfc-core-consumer-decoupling.md` (full RFC)

## Context

Fernando asked the right strategic question: is AAW genuinely consumable by other orgs, or coupled to
our DPS mannerisms? Honest answer: the architecture is *designed* for multi-org use and the spine
(glossary-as-data, schemas, config) is decoupled — but operations, role conventions, and style rules
are still **core code**, the extension layer is unbuilt, and generality is **untested** (DPS is the
only domain). RFC-0006 sets the direction. This is **not** a now-do-everything mandate — DPS-default
is fine — it's a north star so we stop accruing coupling.

## The frame: a "Dialect"

Everything domain/style-specific becomes a consumer-provided **Dialect** (glossary + operation vocab +
section/role conventions + style rules), extending the existing config. **DPS becomes the *reference
dialect*, not the core.** The test: a new org runs AAW with **zero `src/` edits**, providing only a
dialect + handlers.

## The standing rule (the part that matters for your next slices)

When you add domain-specific vocabulary, conventions, or rules in any future slice: **default it to
dialect data/config, not core code.** That alone stops the coupling from growing, even before we pay
down the existing items.

## Concrete moves (prioritized)

- **M1 — operation vocabulary → consumer data** (cheap, high-leverage). Mirror the glossary exactly:
  a data source of operation IDs + `partialGroup`s, DPS as default. Same pattern you proved for terms.
  `src/operations/vocabulary.ts` is the one to move out of code. Worth doing opportunistically.
- **M2/M3** — section/role conventions + style rules (plurals, quote-rules) → dialect config.
- **M4** — build the consumer extension layer (handlers/resource mappings/visitors) when execution
  lands — that's the fulfillment-side decoupling.
- **M5 (the gate)** — run a **second, non-DPS domain** through the pipeline. The only real proof of a
  generic core; it'll expose hidden DPS coupling fast. Pencil it for after the LLM thesis is answered.

## The link to the thesis (worth knowing)

Coupling is inversely tied to whether the LLM earns its place: the deterministic layer is
convention-tuned (coupled by nature); the LLM is the *decoupler* (it absorbs varied phrasing → vocab).
The Dialect handles deterministic portability; the LLM handles stylistic portability. So decoupling and
the dependency/advisory thesis are the same project from two sides — another reason the dependency eval
matters.

No action needed now beyond keeping the standing rule in mind, and M1 when you next touch operations.
RFC-0006 has the full audit + open questions (dialect format, generic-base-plus-extensions, inheritance).
