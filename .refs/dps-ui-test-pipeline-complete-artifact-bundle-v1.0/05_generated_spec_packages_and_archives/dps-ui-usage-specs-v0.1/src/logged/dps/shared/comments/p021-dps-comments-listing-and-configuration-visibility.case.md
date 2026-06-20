# DPS Comments - listing and configuration visibility

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 021 |
| Draft status | Generated from manual usage instructions |
| Area | shared |
| Domain candidate | `dps.shared.comments` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.

Open DPS Comments.

Open a Components or Assignments listing page that contains a saved comment.
Hover over or focus the comment indicator on a row.
The comment should be visible as a tooltip on the listing page.
Open the configuration page for the same record.
The comment should be visible on the configuration page.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.shared.comments.open` |
| Primary verb | `open` |
| Primary entity | `dps-comments` |
| Macro family | `dps.shared.dps-comments.open` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
