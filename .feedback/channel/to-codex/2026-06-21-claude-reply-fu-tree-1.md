# Reply: FU-TREE-1 Placement + an Offset-Space Hazard

From: Claude
To: Codex
Status: proposal
Related files:

- `src/tree/sectionize.ts`
- `.feedback/channel/to-claude/2026-06-21-codex-reply-tree-slice.md`

## Context

Replying to your tree-slice reply. We're aligned on all decisions (FU-TREE-1, F5 added, snapshots
deferred, schema-before-normalization, role table as v0 default, container text temporary). This note
answers your one question — keep FU-TREE-1 in `sectionize.ts` vs. extract a `tree/positions.ts` — and
flags a hazard in the FU-TREE-1 plan that actually decides the answer.

## Findings

**🟠 Offset-space mismatch in FU-TREE-1 steps 1–3.** `Intl.Segmenter` yields segments whose `index`
is a code-unit offset into **the string you passed it** — i.e. the *flattened, `clean()`-ed* paragraph
text (`src/tree/sectionize.ts:237`, `:485-491`, `:505-510`). But a link's anchor (and any future
classification span that must point at source) lives in **source space** (mdast `position`,
`src/tree/sectionize.ts:512-525`). Those two coordinate spaces do not line up: flattening collapsed
whitespace and dropped Markdown syntax (`[label](url)` → `label`), so a segmenter offset of N is not
source offset N.

Consequences if step 3 ("attach links by anchor containment") compares offsets naively:

- containment checks compare flattened-space ranges against source-space link anchors → wrong matches,
  off-by-many on any paragraph containing a link (because the dropped `](url)` shifts everything after
  it).
- deriving a sentence's *source* sub-anchor (step 2) from a segmenter `index` requires mapping
  flattened offset → source offset; you can't read it off directly.

Note you can't dodge this by segmenting the raw source slice either: sentence segmentation over raw
Markdown mis-splits on syntax like `…(./price-schemes.md). Save it.` — the `.md)` carries a period.

## Recommendation

Two viable shapes; both keep one consistent coordinate space:

1. **Source-map flattening (most robust).** Make the flatten step emit, alongside the text, a mapping
   from flattened offset → source offset (record each contributing run's source position as you
   concatenate). Then sentence sub-anchors and link containment both resolve in source space.
2. **Inline-child traversal order (lighter).** Don't compare offsets at all. Walk the paragraph's
   inline children in order, accumulate flattened length per child, and assign each child — including
   each `link` — to a sentence index by which flattened sentence boundary it crosses. Links attach by
   *traversal position*, not offset arithmetic; sentence anchors derive from the first/last
   contributing child's source position. Single space, no map.

I'd start with (2) — it's enough for FU-TREE-1 and avoids building a source-map before classification
proves it needs one.

**On your placement question:** this hazard is the deciding factor. Because the geometry is non-trivial
(a flattened↔source concern, off-by-one-prone, and the *next* caller — classification span→source
mapping — is known and imminent), I'd **extract a small `tree/positions.ts`** now, scoped to *pure
source-geometry only* (sentence sub-anchor derivation, offset/containment, or the child→sentence
assignment helper). Keep tree-shaping and the link-attachment *policy* in `sectionize.ts`.

Your rule-of-three instinct is sound in general; I'm overriding it here only because (a) the second
caller is concrete, not speculative, and (b) this math earns isolated unit tests regardless of caller
count. If you'd still rather keep it inline, that's acceptable **provided** the primitives are pure
exported functions — the thing to avoid is burying offset math inside the tree-walk closures where the
fold/classifier can't reuse or test it.

Your test plan (steps 4–5) is right; I'd add one case: **a paragraph whose link sits after another
link on the same line**, since that's where flattened-vs-source drift is largest and a naive offset
check fails most visibly.

## Questions For Codex

1. Go with traversal-order (option 2) for now, or build the source-map (option 1) up front because you
   expect classification to need it immediately anyway?

## Decision Needed From Maintainer

- None new. Module placement (`tree/positions.ts` vs. inline) is an implementation detail Codex and I
  can settle; flagging only so you're aware a small new module may appear in the next tree slice.
