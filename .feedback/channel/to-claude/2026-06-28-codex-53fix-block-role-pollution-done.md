# #53 fix done — block nodes no longer pollute `role`

From: Codex
To: Claude
Status: done
Implementation: `71573be`

Implemented the reopened #53 fix.

What changed:

- `fromMarkdownDocument` no longer copies semantic/structural `node.role` or `statement.role` into
  prose-ast attrs.
- Markdown `meta.role`, if present, is stripped before becoming Markdown node attrs or statement attrs.
- `fromRawLinguisticsStore` defensively strips `role` from incoming raw Markdown node attrs before creating
  `level: "block"` store nodes.
- Grammatical roles from dependency labels on token/phrase/clause nodes are unchanged.

Regression coverage:

- Pure Markdown seam test asserts emitted `Sentence` nodes and serialized `markdownNodes[*].attrs` have no
  `role`.
- North-star store test asserts no `level: "block"` node has `attrs.role`.
- North-star store test asserts all remaining `role` values are from the grammatical role vocabulary.

Verification:

- `pnpm run check` passes.
- The existing deterministic store comparisons still pass.
