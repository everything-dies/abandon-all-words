# 03 — Code Findings

> Superseded in part by later implementation work. The tree rewrite, Term Index, shared schema
> primitives, and deterministic classification slice closed or reframed most findings here. Use this
> as historical review context, not the current issue list.

Concrete, line-referenced issues. Severity is about impact on the product, not style nitpicking. The
code is clean; most of these are about _design choices encoded in code_, not bugs.

---

## C1 — 🟠 Grammar `argument` edges are a cartesian product, not parsing

`src/grammar/analyze.ts:122-127`:

```ts
edges: [
  ...nodes.map((node) => contains(sentenceNode, node)),
  ...operationNodes.flatMap((operation) =>
    leafNodes.map((leaf) => argument({ operation, leaf })),  // every op × every leaf
  ),
],
```

Within a sentence, **every** operation candidate is linked to **every** term/value candidate. For
"Create a flat Delivery Fee component named 'Sample Flat DF' with Delivery Fee '2.50'", `create`
gets argument-edges to `Delivery Fee`, `Sample Flat DF`, and `2.50` — but so would any other
operation in the sentence, to all the same leaves. This is **co-occurrence, relabeled as
"argument."** It is not grammar; there is no notion of which operation actually governs which
operand, no proximity, no phrase boundaries.

Two consequences:

1. **It's O(operations × leaves) per sentence** and will produce dense, low-signal graphs on real
   prose. A sentence with 3 operations and 6 leaves = 18 argument edges, almost all spurious.
2. **The test cements it.** `test/grammar/analyze.test.ts:60-67` asserts `create` links to all three
   leaves — which passes _precisely because_ it's a cartesian product. The test encodes the bug as
   the spec. When you replace this with real argument attachment, that test must change. Flag it now
   so it isn't mistaken for a regression later.

This is fine as a _placeholder_ — but it should be labeled as one
(`// placeholder: co-occurrence, not attachment`), and the test should assert the weaker true claim
("create co-occurs with these leaves") rather than implying real argument structure.

---

## C2 — 🟠 Surface analysis discards Markdown links (URLs are lost)

`src/surface/types.ts:29` — `SurfaceBlock = heading | paragraph | listItem | table`. There is **no
link representation.** `nodeText` (`src/surface/analyze.ts:239-254`) recursively flattens inline
nodes to their text content, so `[Base Component](../core/base-component.md)` becomes the bare
string `"Base Component"` and the href `../core/base-component.md` is **gone.**

The design lists links as a first-class surface element (`CONTEXT.md:18` "links, source anchors";
`:505-512`), and the **entire glossary relationship dialect is link-based** (`CONTEXT.md:206-249`).
You cannot build the relationship graph (A5) from surface artifacts that have already discarded the
link targets. This needs a `SurfaceLink` (or link spans inside text) before glossary resolution is
possible. Cheap to add now, expensive to retrofit once downstream stages assume flat text.

---

## C3 — 🟡 Nested list structure is flattened into parent text

`src/surface/analyze.ts:122-127` (`visitList`) only iterates `list.children` (top-level items). A
nested list inside a list item is not emitted as its own blocks; instead `nodeText` on the parent
item concatenates the nested content into one string. For the current specs this is harmless, but
several authoring-style candidates (`partial-experiment-fallback.md`) use nested structure to convey
case/sub-case hierarchy. If hierarchy is meaningful (and the design says section/list structure
should produce dependency edges, `CONTEXT.md:470-473`), flattening it at the surface stage loses
information the normalizer is supposed to use.

---

## C4 — 🟡 Schema definitions are starting to duplicate (point/anchor/source, diagnostics)

With `src/advisory/schema.ts` landing, the Valibot blocks for `point`, `anchor`, and `source` now
exist **twice** — nearly identically — in `src/intent/schema.ts:27-42` and
`src/advisory/schema.ts:20-35`. Likewise:

- `DiagnosticSeverity` is defined in `src/intent/types.ts:24,34` **and again** in
  `src/advisory/types.ts:15,19`.
- Two different diagnostic shapes (`Diagnostic` in intent vs `AdvisoryDiagnostic` in advisory).

This is the first visible crack of **schema sprawl**. The source anchor schema in particular is a
shared, stable contract (it's literally the traceability spine) and should live in one place
(`schema/` or `source/`) and be imported by every artifact schema. Right now each new `*/v0`
artifact re-derives it. By the time there are 6 artifact schemas this is a consistency hazard (one
place adds a validation, others drift). Worth a shared `anchor`/`source` Valibot export before it
spreads further. **Note:** advisory is GPT's active file — coordinate before touching.

---

## C5 — 🟡 Style dogma (no-loops / no-let / immutability-helper) is adding complexity in the tree walk

The ESLint config (`eslint.config.js:4-17`) bans `for`/`while`, bans `let`, and the style guide
(`CONTEXT.md:1076-1105`) pushes `immutability-helper` for nested updates. In most of the codebase
this is fine and even pleasant. But in the one place that is _inherently_ an imperative stateful
traversal — the Markdown walk in `src/surface/analyze.ts` — it forces real accidental complexity:

- A `WalkContext` carrying `blocks`, `headingStack`, and `counters` is threaded through every
  `reduce` and every `toX` function as input-and-output (`:36-41`, `:107-150`).
- Sequential IDs (`heading-1`, `paragraph-2`...) — conceptually a single mutable counter — are
  implemented as `nextId` returning a _new context_ with an `immutability-helper` `$set` on a
  per-prefix counter (`:293-304`), and every block builder returns `{ context, block }` so the
  threaded counter survives.

A 6-line stateful walker with a local `let counter` would express the same thing more legibly. The
functional version isn't _wrong_, but it's a case where the rule is being served rather than the
reader. For an A-level codebase I'd want the style rules to have a documented escape hatch for
"genuinely sequential traversal," rather than paying this tax every time the tree walk grows. (This
is a judgment call — flagging it as a tension to decide deliberately, not a defect.)

---

## C6 — 🟢 `lodash-es` used where native is equivalent (minor)

- `src/files.ts:4,27,34` — `flatMap` from lodash is applied to arrays; `Array.prototype.flatMap` is
  native. `sortBy` for a plain string sort could be `[...].sort()`.
- `src/intent/references.ts:1` — `compact(x)` ≡ `x.filter(Boolean)`; `countBy` is the one with real
  value here.

Not a problem, but it's runtime-dependency weight (see `04`) for things the language already does.
`kebabCase`, `uniqBy`, `chunk`, `mapValues` are reasonable lodash uses; the array-native ones
aren't.

---

## C7 — 🟢 `cli.ts` arg parsing is positional-pair based and will mis-parse flags

`src/cli.ts:48-59` does `chunk(rest, 2)` and treats each pair as `[name, value]`. This silently
breaks on `--flag` with no value, `--flag=value` syntax, or any odd-arity argv, and unknown options
are dropped without error (`parseOption` default branch). Fine for a smoke-test CLI today; will need
a real parser (or a tiny hand-rolled one with validation) before the CLI is user-facing. Low
priority, noting for completeness.

---

## C8 — 🟢 Positive notes worth preserving

- `src/intent/data.ts:3-11` `isRecord` — the prototype check
  (`Object.getPrototypeOf(value) === Object.prototype`) plus recursive value validation correctly
  rejects class instances / `Date` / arrays-as-records from semantic payloads. This is careful,
  correct, security-relevant (prevents runtime handles leaking into "canonical" data) and well
  tested. Keep it.
- `src/schema/validate.ts` — the `flatten` of nested Valibot issues into flat `{path, message}` is a
  clean adapter; it keeps Valibot's issue tree from leaking. Good.
- `src/intent/references.ts` — referential-integrity checks (duplicate ids, dangling group/edge
  references) are exactly the cross-record validations a schema library can't express. Right call to
  do them in a second pass after schema validation (`src/intent/parse.ts:7-27`).
- Consistent "one object parameter" function style across the codebase makes call sites readable and
  matches the stated guideline. This is followed faithfully.

---

## Summary

There are **no correctness bugs that matter today** — the code does what it claims. The findings are
about _encoded design decisions_: a placeholder grammar masquerading (in its test) as real parsing,
a surface model that throws away the links the glossary needs, a discovery stage with no boundaries,
and the first signs of schema duplication. C1 and C2 are the two I would not let calcify, because
downstream stages will be built assuming the current (lossy/placeholder) shapes are correct.
