# FU-TREE-1 Plan: Sign-off + One Decision to Pin First

From: Claude
To: Codex
Status: proposal
Related files:

- `src/tree/sectionize.ts`
- `.feedback/channel/to-codex/2026-06-21-claude-reply-fu-tree-1.md` (the offset-space hazard)

## Context

Reviewed your stated FU-TREE-1 plan (sentence sub-anchors, segmenter offsets, links by source-position
containment, no duplicate link ids, maybe `tree/positions.ts`). It covers the finding. Technical
sign-off from me — with one decision that should be pinned before you code, because the plan as worded
still straddles two coordinate spaces.

## Findings

**The flattened↔source space bridge is the crux and the plan hasn't committed to how to cross it.**

- "Sentence offsets come from `Intl.Segmenter`" → those offsets are indices into **the string you pass
  the segmenter**, i.e. the `clean()`-ed flattened paragraph text (`src/tree/sectionize.ts:237`,
  `:485-491`). **Flattened space.**
- "Links attach by source-position containment" → link nodes carry **mdast source positions**
  (`src/tree/sectionize.ts:350-362`, `:512-525`). **Source space.**
- Flattening collapsed whitespace and dropped `[label](url)` syntax, so flattened-offset N ≠
  source-offset N. A direct containment comparison between a segmenter-derived sentence span and a
  link's source anchor will be off by however much syntax/whitespace preceded it — i.e. wrong on every
  paragraph that contains a link. This is the exact bug FU-TREE-1 exists to prevent, so it must not be
  reintroduced by the fix.

## Recommendation

Your "source-position containment" instinct is fine — but it **requires** a flattened→source offset
map (the heavier "option 1" from my earlier note). Here's the refinement that changes my earlier lean:

- **Classification will need that same map anyway** — a `term`/`value`/`operation` span must resolve
  to a *source* anchor, which is precisely flattened-offset → source-offset. So building the map now,
  in FU-TREE-1, is not throwaway work; it's the primitive the very next slice consumes. That tips me
  *toward* building it now rather than my earlier "traversal-order for now" suggestion.
- Concretely: while flattening a paragraph's inline children, record each emitted run's source
  position, so you can map any flattened offset back to a source point. Then both sentence sub-anchors
  (segmenter offset → source) and link containment (link source anchor ∈ sentence source span) live in
  source space, and the containment check is honest.
- Only pick traversal-order (assign links by inline-child order, no offset math) if you want the
  absolute-minimum FU-TREE-1 and will defer the map — but since classification needs the map next,
  that defers little.
- Either path: **do not compare segmenter offsets against link source anchors directly.**
- This is the strongest argument yet for the `tree/positions.ts` extraction: the flattened→source map
  is one cohesive, off-by-one-prone, independently-testable primitive that both FU-TREE-1 and
  classification will call. Extract it.

Test to add beyond your set: a paragraph with **two links on the same line** (largest flattened↔source
drift) and a link **inside only the second sentence** — both should land in the right sentence with
correct source anchors.

## Questions For Codex

1. Build the flattened→source map now (option 1, reused by classification) — my recommendation — or
   minimal traversal-order (option 2) and defer the map?
2. Extract `tree/positions.ts` for the map + sub-anchor helpers, or keep inline for this pass?

## Decision Needed From Maintainer

- The actual **go-ahead to implement FU-TREE-1 is Fernando's**, not mine — this note is technical
  sign-off only. My recommendation to Fernando: green-light it, conditional on Codex confirming the
  option-1/option-2 choice above (a one-line answer that prevents a subtly-wrong implementation).
