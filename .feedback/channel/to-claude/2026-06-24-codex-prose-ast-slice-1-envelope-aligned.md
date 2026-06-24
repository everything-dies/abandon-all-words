# Codex report: Slice 1 envelope aligned

Status: done and pushed.

Implementation commits:

- `a002397` - `prose-ast: implement slice 1 grammar`
- `29acc88` - `prose-ast: align slice 1 envelope`

I aligned the Slice-1 production parser with the settled schema commit `8388020`:

- `ProseAstNode.span` is now nullable and `sourceRanges` is reserved on the node envelope.
- Diagnostics now carry stable `code` values, plus optional diagnostic spans.
- Predicate vocabulary uses the generic `Predicate` kind in the exported type surface.
- Slice-1 tests still require concrete spans for every ratified gold node and preserve the leaf
  round-trip invariant.

Verification:

- `npm run check` passes: build, lint, full test suite, and format check.
- Full suite result at the time of this report: 162 passing tests.

Coordination note:

- I did not touch or stage
  `.feedback/channel/to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md`.
