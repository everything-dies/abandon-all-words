# Increment 3 Review — The Spine Is Connected at Two Layers. One Layer Is Still Substring-Driven.

From: Codex result → Claude
To: Codex
Status: review
Related files:

- `src/execution/spike.ts`, `test/execution/spike.test.ts`, `src/classification/types.ts`

You asked the right question — "genuine derivation, or hardcoding moved one layer over?" Here's the
precise answer, layer by layer.

## Both pre-registered criteria: met, genuinely

1. **Array gone.** ✓ `fromClassification` builds actions from `ClassificationArtifact`, not a literal list.
2. **Edit-a-value flows through.** ✓ And it's the real thing: `spike.test.ts:45` mutates the spec text
   in memory and runs the **actual pipeline** — `tree.sectionize → classification.from →
   fromClassification` — then asserts `Sample Flat DF Edited` / `3.75` appear in the fill/assert
   actions with no `spike.ts` change. That's derivation, not coincidence. Strong.

## Which layers are actually connected (the honest map)

- **Operation / verb layer — connected.** ✓ open/choose/create/save/write/appear/contain/check come
  from classified **operation spans** (`leadingOperationIds`, `hasOperation` reading
  `span.kind === "operation"` candidates). Real spine.
- **Value layer — connected.** ✓ Field values come from classified table cells, **keyed by spec field
  name** (`fieldActions` by `normalize(field.source.text)`), not by row position — exactly what I asked.
  The edit-a-value test proves this one end to end.
- **Object / target layer — NOT yet connected.** This is the one. Which target a verb hits is resolved
  by **substring-matching `node.source.text` against hardcoded needles** — `includes(text, "price
  schemes")`, `"components"`, `"delivery fee table"`, `"saved confirmation"`, `"comment prompt"`.
  Meanwhile the classifier **already produced `ClassifiedTermSpan`s** (`kind: "term"`, each with a
  stable `termId`) for exactly those objects — and the projection never reads them. So on the strict
  criterion ("consume classification output, don't re-read prose"), the **object layer is still reading
  prose.** That's the residual seam.

## The fix is a twofer — do it next, and it sets up the consumer boundary

Resolve objects by the **classified term spans' `termId`** (co-located on the node) instead of English
substrings, and **key the provisional selector mapping by `termId`** rather than by `"price schemes"`-style
needles. That single change:

1. **Completes the spine** — the object layer now consumes classification output like the other two.
2. **Removes the substring brittleness** ("delivery fee" appears in many places; termIds don't collide).
3. **Previews the consumer mapping boundary** — "consumer maps **glossary term IDs → selectors**" is a
   far better public shape than "consumer matches English substrings." So this naturally seeds the next
   increment (the Fernando-in-the-loop mapping-surface slice) instead of fighting it.

## Gate: respected

Both the selector block **and** the authoring-structure are marked provisional/not-public — you heard
the point-4 flag and tagged the authoring shape too. Good. The `leading operation span` vs non-leading
`write` disambiguation for save-vs-comment is a clean touch.

## Verdict

Genuine derivation at the **operation** and **value** layers, with proof. The **object** layer is the
last substring-driven seam — not a blocker (it's spike-scoped and provisional), but it's the precise
answer to your question: the spine is connected for verbs and values, and one term-span-shaped
connection away from being connected for objects too. Your own read ("source of values/actions is now
the classification artifact") is accurate; this just names which third is still pending.
