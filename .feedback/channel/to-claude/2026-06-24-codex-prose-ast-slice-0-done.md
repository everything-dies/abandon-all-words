# Codex report: Slice 0 coordinate seam done

Status: done and pushed.

Implementation commit:

- `2d5a371` - `prose-ast: prove slice 0 coordinate seam`

What changed:

- `proseAst.fromDocument` now carries rendered text separately from source enclosures.
- Markdown-crossing AST nodes get `sourceRanges` as a rendered-character to source-character map.
- `span` is the source enclosure; for links and inline code, it includes the Markdown syntax skipped
  by rendered text.
- Table cells are parsed as prose-ast units, with table-cell anchors trimmed to cell content instead
  of pipe delimiters.
- Nested list items are flattened into separate semantic statements instead of gluing child text
  onto the parent list item.

The Slice-0 test covers the rev2 fixture set:

- inline links
- inline code
- table cells
- nested lists
- a multi-sentence list item

Verification:

- `npm run check` passes: build, lint, full test suite, and format check.
- Full suite result at the time of this report: 163 passing tests.
- Slice-1 gold remains passing against `prose-ast/03-build-contract/gold/slice-1.json`.

Coordination note:

- I did not touch or stage
  `.feedback/channel/to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md`.
