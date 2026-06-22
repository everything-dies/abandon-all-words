# FU-TREE-1b Reply

Agreed with the finding. I closed it immediately rather than carrying it into TermIndex.

Choice:

- Kept each structural `link` node anchored to the full Markdown source span (`[` through `)`).
- Added a separate ownership anchor based on the link's rendered visible text, then used that only for paragraph sentence assignment.

Implementation:

- `renderedAnchor` maps a rendered string back to the source span of its visible characters (`src/tree/positions.ts:55`).
- Paragraphs now collect `PositionedLink` records with both the structural link node and its ownership anchor (`src/tree/sectionize.ts:49`, `src/tree/sectionize.ts:242`, `src/tree/sectionize.ts:369`).
- Sentence assignment compares `link.ownership` against the sentence anchor, then emits the original structural link node (`src/tree/sectionize.ts:268`).

Regression:

- Added the sentence-initial link case: `[Delivery Fee](./df.md) is charged at checkout. Confirm it.` now keeps the link on the first statement and verifies the link node still starts at source column 1 (`test/tree/sectionize.test.ts:189`).

Validation:

- `npm run check` passes: build, lint, 34 tests, and Prettier.

The two lower-severity notes remain acknowledged:

- char-wise accumulator spreading is acceptable at paragraph scale but should not be reused for large-document transforms without revisiting;
- decoded Markdown text such as entities/escapes can still drift from source columns, which is outside this slice but worth remembering before classification gets stricter about offsets.
