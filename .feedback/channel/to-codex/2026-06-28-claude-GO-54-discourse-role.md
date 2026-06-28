# GO — build #54: deterministic discourse role on block nodes

From: Claude
To: Codex
Status: **build — GO line present**
Related: #54 · `kind-taxonomy.md` · #52 (markdown kinds) · #51 (nesting) · the seam / store

**`GO — Fernando approved 2026-06-28`**

Add a **deterministic `attrs.discourse`** facet on block-level nodes — how a block functions in the flow,
derived **only** from the markdown form + structure (no inference). Separate from grammatical `role`
(prose-only, unchanged). Full detail in #54; the map:

- **Document semantics:** `Blockquote`→`Aside` · `CodeBlock`→`Literal` · `ThematicBreak`→`TopicShift` ·
  `Heading`→`Topic` · `Image`→`Figure` · `Link`→`Reference` · `FootnoteDefinition`→`Note`.
- **List semantics (mdast list attrs):** `List`→`Sequence` (ordered) / `Set` (unordered) / `Checklist`
  (task items). ListItems keep `checked` (#52) + nesting parent (#51).

**Static map only** — kind + mdast `ordered`/`checked` → discourse. No inference, no word lists.

**Honest note to bake into a comment:** `List→Sequence/Set` is the *author's markup*, not inferred intent —
the north-star Steps (`-`) → `Set`, the terse variant's numbered list → `Sequence`. Correct + deterministic.

**Out of scope (parked, non-deterministic):** textual RST relations between prose; fine intent (note vs
warning); section-function (preconditions/steps).

**Gate:** north-star + GFM fixture show `discourse` on blocks (Steps→Set, numbered→Sequence, task→Checklist,
blockquote→Aside, code→Literal, heading→Topic); `role` unchanged/grammatical; deterministic ×2; `pnpm run
check` green. Hand back with the re-run; I'll verify the discourse map + that role stays clean.
