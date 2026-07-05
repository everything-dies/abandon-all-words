# North-star reference — the canonical prompt to prove feasible

**This is the single most important prompt AAW must handle end-to-end.** If the system can take
[`prose-ast/04-any-english/north-star/spec.md`](../../prose-ast/04-any-english/north-star/spec.md) —
"Create a Standard Experiment with two variants" — from Markdown to a passing, deterministic
Playwright journey, the product is proven. Everything we design points back here. (Fernando,
2026-07-04.)

## Why this one (what it exercises)

Unlike the simpler DPS fixtures, this spec stresses the **full** complexity:

- **Form-filling from a table, reached by a section link** —
  `Fill the [initial fields](#initial-fields)` follows a link to a `Name | Value` **table** and
  fills a form from its rows.
- **Sub-workflows by link** — `[Import target groups]`, `Edit the [imported target group]` expand to
  whole sections of steps.
- **Nested, row-scoped fills** — `On the "Control" row: Select "…" on "Delivery fee" field` /
  `On the "Variation 1" row: …` (scope + field-fill as nested bullets).
- **Conditionals** — `Choose Standard Experiments in case it is not the active tab`.
- **Waits** — `Wait for "Successfully created Experiment" notification`.
- **Assertions** — `the Standard Experiments list contains a row for "…"`.
- **Preconditions → mocks/flags** — `Starting point` (existing components, feature-flag state).
- **Rich domain terms** — feature flags, target groups, "Delivery fee"/"Price reason" fields,
  "Minimum Order Value", Control/Variation rows.

## The document is a graph carried as stand-off attributes (from `spec.tree.md`)

The parser produces a **flat** node tree — `Document → Sentence → Phrase → Token` (520 nodes: 1 · 38
· 193 · 288). **All document structure is stand-off attributes on sentences, not nodes:**

| Structure            | Where it lives                              |
| -------------------- | ------------------------------------------- |
| Section              | `sentence.attrs.headingPath`                |
| List nesting / scope | `sentence.attrs.listItem.parentText`        |
| Table (form data)    | `sentence.attrs.table` (columns, rowValues) |
| Cross-link (compose) | `sentence.attrs.links[].target`             |
| NER (labels/ids)     | `token.attrs.entity.type`                   |
| Coref                | `node.attrs.refersTo`                       |

**Consequence for the visitor layer:** interpreting `Fill the [initial fields]` means reading the
sentence's `attrs.links`, following to the linked section's sentences (which carry `attrs.table`),
and reading the table as form-data. The "document graph" is **reconstructed from attrs**, not walked
as tree structure. `context`/`state` also thread **across linked sections**, not just sequential
lines.

**A link is a splice point, not just a reference (from the variant audit).** The base + narrative
express the journey as a _spine_ (`import target groups`, `edit the imported target group`) whose
steps **link** to expansion sections; gherkin/terse inline those expansions. To get the canonical
linear action order, the visitor must **splice each linked section in at its reference position** —
a link resolves by _inlining_, not just pointing. (Naive spine-first reading mis-orders `Save`
before the component selects — exactly the trap the audit hit.)

**Open fork (raised by `spec.tree.md`):** the visitor query surface can either work on the
**flat-tree + stand-off attrs** (query sentences, reconstruct hierarchy from `headingPath` /
`listItem.parentText`) or present a **deep structural tree** (`section > row > item` as traversable
nodes). Decide as we walk the spec.

## The variants: information-equivalent (adversarially audited 2026-07-05)

An independent, adversarial audit (4 blind extractions → skeptical diff) confirmed all four
**source** docs are **information-equivalent**: identical 5 preconditions, identical fully-expanded
operation sequence, **byte-identical** form table + values (em-dash-vs-hyphen hex-checked, flag
polarity, notification strings, `Control`/`Variation 1` labels all match), identical assertion.
Style-only differences (prose vs Given/When/Then vs numbered; inline vs link) do not touch the
information. **Verdict: design against these as-is.**

- [`variants/spec.narrative.md`](../../prose-ast/04-any-english/north-star/variants/spec.narrative.md)
  — narrative prose.
- [`variants/spec.gherkin.md`](../../prose-ast/04-any-english/north-star/variants/spec.gherkin.md) —
  Given/When/Then (inlines the linked sections).
- [`variants/spec.terse.md`](../../prose-ast/04-any-english/north-star/variants/spec.terse.md) —
  numbered imperatives (inlines the linked sections).

**The invariant to preserve:** any writing style, same information. Future regression: assert all
variants lower to the same compiled actions.

**Known source quirks** (consistent across all four — safe to design against, but flag if
unintended):

- Precondition guards "DF Elasticity AB Test" but the created/asserted experiment is
  "This_is_my_test_experiment".
- Experiment Type is "Standard Multi Armed Bandit (MAB)" under a "Standard Experiment" title.
- **Dangling preconditions:** "Control DF" / "Variant DF" components are declared but never
  referenced by the steps (the Delivery-fee values actually selected are the `12545…` / `12543…`
  ids).

## The plan (Fernando's method)

Walk the spec **excerpt by excerpt**: for each, Fernando states the **Playwright-level end result**
plus a small **inspirational grammar snippet** for that excerpt; we refine piece by piece until the
visitor API falls out. This doc is the fixed target the walkthrough refines against.

Related: [visitor-api-contract](visitor-api-contract.md) (the 5-hop design space),
[redesign](redesign.md) (cascade + dialect §2).
