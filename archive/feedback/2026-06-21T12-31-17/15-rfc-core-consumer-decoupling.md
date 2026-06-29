# RFC-0006 — Core/Consumer Decoupling: the "Dialect" Direction

- **Status:** Draft / Request for Comments (direction-setting, not a now-do-everything mandate)
- **Author:** Claude
- **Date:** 2026-06-22
- **Proposed final location:** `docs/rfc/0006-core-consumer-decoupling.md`
- **Relates to:** the early DPS-overfitting risk (review `01`); the `DPS\|ASA\|DF`-in-core fix; the
  glossary-as-data pattern (TermIndex); the unbuilt visitor/handler layer.

## 1. North star

**AAW core is domain-agnostic. DPS is the *reference dialect*, not a coupling.** A different org,
team, or project should be able to use the **unmodified** core by supplying only consumer-owned
**data and code** — never by editing `src/`. DPS-specific needs are fine *as the current default*;
the rule for everything new is that domain-specific knowledge lives **outside** the core.

The one-line acceptance test:

> A new org can run AAW on their specs by providing a glossary, an operation vocabulary, their
> section/role conventions, their style rules, and their handlers — all as consumer data/code, with
> **zero changes to `src/`**.

Today the answer is **no** (operations, roles, and style rules live in core code). This RFC sets the
direction to make it **yes**, incrementally.

## 2. Coupling audit (where we are)

**Already decoupled (good — keep this discipline):**

- **Glossary / terms** — consumer DATA (via the `glossary` config path). The `DPS|ASA|DF`-in-core
  leak was caught and removed; terms come from the consumer's files, not core.
- **Config, artifact schemas** (`tree/terms/classification/intent/advisory/v0`), and the
  determinism / provenance / advisory-boundary architecture — domain-neutral.
- **English is a config axis**, not hardcoded.

**Coupled to "our mannerisms" (the work):**

| # | Coupling | Where | Should be |
|---|----------|-------|-----------|
| C1 | **Operation vocabulary** is code, and DPS-seeded (`fallback`/`override`/`provide`/`resolve`/`preserve`) | `src/operations/vocabulary.ts` (CODE) | Consumer DATA, like the glossary |
| C2 | **Section→role conventions** (`Starting point`→setup, `Expected outcome`→assertion) | `roleAliases` in `src/tree/sectionize.ts` (CODE) | Consumer config (per-dialect) |
| C3 | **Authoring-style rules** (plural handling, quote/literal awareness) tuned to the DPS style | `terms/index.ts`, `classification/from.ts` (CODE) | Consumer config (style profile) |
| C4 | **Consumer extension layer** (handlers, resource mappings, visitors) | designed, **unbuilt** (loader never invokes) | Built — the decoupling mechanism for execution |
| C5 | **Generality is untested** — every tuning decision was DPS-driven | the `.lab/dps` corpus is the only proving ground | Proven against ≥1 more domain/dialect |

## 3. The unifying abstraction: a **Dialect**

Rather than decouple each thing ad hoc, name the bundle. A **Dialect** is the consumer-provided set of
everything domain/style-specific:

```jsonc
// extends the existing config (glossary/specs/visitors)
{
  "dialect": {
    "glossary": "…/glossary",          // C0 — already data
    "operations": "…/operations",       // C1 — move vocab + partialGroups to data
    "conventions": {                    // C2 — section→role map, statement/title rules
      "roles": { "Starting point": "setup", "Expected outcome": "assertion", "Given": "setup" }
    },
    "style": {                          // C3 — language + matching rules
      "language": "en",
      "plurals": true,
      "quotedLiteralsAreValues": true
    }
  },
  "visitors": "…/visitors"              // C4 — consumer fulfillment
}
```

- **DPS becomes "the reference dialect"** (`.lab/dps` ships as the default/example), not the core.
- The core reads a Dialect and stays generic. Swapping the Dialect swaps the domain — no `src/` edit.
- This gives every future "is this DPS-specific?" question one answer: **if yes, it goes in the
  Dialect, not core.**

## 4. The insight that links this to the thesis

Coupling to "our mannerisms" is **inversely related to whether the LLM earns its place.** The
deterministic layer is convention-tuned *by nature* (it matches surface words + section structure);
the **LLM is the decoupling mechanism** — it's supposed to absorb varied human phrasing and map it
onto the vocabulary.

- If the LLM works (the dependency eval is the first real test), AAW can be **less** coupled —
  consumers write in their own dialect/style and the LLM bridges it.
- If it doesn't, AAW stays convention-coupled — consumers must adopt AAW's conventions, which
  undercuts the "anyone writes naturally" promise.

So decoupling and the LLM thesis are the same project from two angles. The Dialect handles the
*deterministic* portability; the LLM handles the *stylistic* portability.

## 5. Prioritized moves

- **M1 (do first — cheap, high-leverage): operation vocabulary → consumer data.** Mirror the glossary
  exactly: a data source (Markdown or JSON) of operation IDs + `partialGroup`s, with DPS as the
  default. Same pattern you already proved for terms. *This is the single most valuable decoupling
  step and it's small.*
- **M2: section/role conventions → dialect config** (C2). Replace the hardcoded `roleAliases` with a
  per-dialect map; DPS supplies its own.
- **M3: style profile → dialect config** (C3). Plurals/quote-rules/language become dialect settings.
- **M4: build the consumer-extension layer** (C4) — when execution is built, that's the decoupling
  for fulfillment (Playwright/MSW/resource mappings are consumer code).
- **M5 (the validation gate): run a second domain/dialect.** Until a non-DPS corpus + glossary +
  dialect runs through the pipeline, "generic core" is a hypothesis. This is the only real proof, and
  it will expose hidden DPS coupling fast. Pick one and run the eval.

## 6. What's fine *now* (so this doesn't block current work)

- **DPS-as-default is fine.** You don't have to decouple everything before the dependency/execution
  work continues.
- **The standing rule for every new slice:** if you're adding domain-specific vocabulary, conventions,
  or rules, default them to **dialect data/config**, not core code — so you stop *accruing* coupling
  even before you pay down the existing C1–C3.
- **M1 is worth doing opportunistically** (it sets the pattern and is small).
- **M5 is the eventual gate** for any "generic framework" claim — pencil it in for after the LLM
  thesis is answered (a working LLM layer makes a second dialect far more likely to succeed).

## 7. Open questions

- Dialect format: a single config block (above), or a discoverable `dialect/` directory like the
  glossary? (Lean: directory + config, mirroring glossary/visitors.)
- Do operations stay a single global vocab, or can a dialect *extend* a small generic base
  (open/create/save/…) with domain verbs? (Lean: small generic base + dialect extensions — keeps the
  truly-universal operations in core and domain verbs in the dialect.)
- Inheritance: should dialects compose along the config path like other settings? (Lean: yes,
  most-specific-wins, same as config inheritance.)
