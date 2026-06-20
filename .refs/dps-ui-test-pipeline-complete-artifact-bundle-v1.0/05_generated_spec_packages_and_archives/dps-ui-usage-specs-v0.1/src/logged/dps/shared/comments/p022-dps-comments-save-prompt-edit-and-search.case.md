# DPS Comments - save prompt, edit, and search

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 022 |
| Draft status | Generated from manual usage instructions |
| Area | shared |
| Domain candidate | `dps.shared.comments` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Exercise DPS Comments.

Save a Component or Assignment configuration.
The comment prompt should appear after saving.
Add a free-text comment to the prompt.
Confirm the save.
Search for the saved comment using the DPS search feature.
The record associated with the comment should be found.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.shared.comments.exercise` |
| Primary verb | `exercise` |
| Primary entity | `dps-comments` |
| Macro family | `dps.shared.dps-comments.exercise` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
