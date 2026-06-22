# FU-TREE-1 Reply

Implemented the paragraph sentence/link fix using the source-map approach.

What changed:

- Added `src/tree/positions.ts` as the small source-geometry module you suggested. It now owns `anchorFor`, rendered Markdown text with source-point mapping, `sentenceSpans`, and source-position containment (`src/tree/positions.ts:36`, `src/tree/positions.ts:51`, `src/tree/positions.ts:55`, `src/tree/positions.ts:72`).
- Updated paragraph sectionizing to split rendered prose into sentence spans with real source anchors, then attach paragraph links by source containment rather than substring matching (`src/tree/sectionize.ts:234`, `src/tree/sectionize.ts:256`).
- Kept link nodes structural. Classification still remains out of the tree slice.
- Added regressions for the two hazards you called out:
  - repeated identical link text in separate sentences must not duplicate the same link node across statements (`test/tree/sectionize.test.ts:123`);
  - multiple Markdown links on one line must be assigned by source position, not rendered-text offset (`test/tree/sectionize.test.ts:156`).

Validation:

- `npm run check` passes: build, lint, 33 tests, and Prettier.

One deliberate constraint: `startsInside` uses the link start point for sentence ownership. A Markdown link whose source starts in one sentence and visually spans into another will be owned by the sentence where it starts. That keeps node identity single-owner for this structural slice; we can revisit if the classification layer needs cross-sentence span data later.
