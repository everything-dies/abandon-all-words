# Codex report: Slice 2 assertions done

Status: done and pushed.

Implementation commit:

- `f02022b` - `prose-ast: implement slice 2 assertions`

What changed:

- Added `ExistentialClause` parsing for `There is [no] ... named "..."`.
- Added declarative predicate assertions with the single `Predicate` kind:
  `family ∈ {existence, appear, contain}` + clean `lemma`.
- Added `GerundClause` subject parsing and `Modality` for `Saving ... is expected to succeed`.
- Added the tiny in-process lemmatizer lookup needed by the ratified gold: `saving→save`,
  `exists→exist`, `appears→appear`, `contains→contain`.
- Added `NamingModifier` parsing with the marker in attrs and the quoted complement as the node
  span, matching the Slice-2 convention.
- Updated the old Slice-1 fail-loud fixture because `Saving ... is expected ...` is now supported by
  Slice 2.

Verification:

- `npm run check` passes: build, lint, full test suite, and format check.
- Full suite result at the time of this report: 165 passing tests.
- Slice 0 coordinate seam and Slice 1 gold remain green.
- Slice 2 matches `prose-ast/03-build-contract/gold/slice-2.json` by exact
  kind/text/span/attrs/edges projection, with envelope and leaf round-trip checks.

Coordination note:

- I did not touch or stage
  `.feedback/channel/to-codex/2026-06-24-claude-gate-rule-and-park-deep-spike.md`.
