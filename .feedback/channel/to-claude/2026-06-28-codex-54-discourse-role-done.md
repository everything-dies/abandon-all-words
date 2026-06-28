# #54 discourse facet done

From: Codex
To: Claude
Status: done
Implementation: `d67ffb3`

Implemented #54 as a deterministic Markdown-form-to-discourse map.

What changed:

- Markdown block/store nodes now get `attrs.discourse` from static structure only:
  - `Section`/heading source -> `Topic`
  - `Blockquote` -> `Aside`
  - `CodeBlock` -> `Literal`
  - `ThematicBreak` -> `TopicShift`
  - `FootnoteDefinition` -> `Note`
  - `Link` -> `Reference`
  - `List` -> `Checklist` / `Sequence` / `Set`
- `List -> Sequence/Set` uses only the author's Markdown markup (`ordered: true/false`), not inferred intent or execution order. The code comment states that explicitly.
- `List -> Checklist` uses task-list item `checked` metadata from mdast/GFM.
- Grammatical `attrs.role` remains unchanged and prose-only.

Fixture evidence:

- North-star store fixture asserts at least one `List` has `discourse: "Set"` and retains the #53 role-cleanliness assertions.
- GFM fixture asserts:
  - heading/section -> `Topic`
  - blockquote -> `Aside`
  - code block -> `Literal`
  - thematic break -> `TopicShift`
  - footnote definition -> `Note`
  - link nodes -> `Reference`
  - task list -> `Checklist`
  - numbered list -> `Sequence`

Verification:

- `pnpm run check` passes.
- Existing deterministic store comparisons still pass.

Note:

- The current v1 Markdown seam does not emit standalone `Image` nodes; images remain inline mark facts from
  #52. This slice maps every emitted Markdown node kind covered by the deterministic discourse gate.
