# Settings - review component requirements for scheme assignments

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 088 |
| Draft status | Generated from manual usage instructions |
| Area | settings |
| Domain candidate | `dps.settings.scheme-assignments` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Exercise Settings.

Scheme Assignments-such as Automatic Assignments, Campaigns, and Overrides-are pricing configurations within the DPS setup, structured through various components.
For a comprehensive overview: In DPS select settings on top left corner that is before the global entity id.
This provides a clear overview of the requirements of each component (columns) within all scheme assignments (rows).
It's a helpful reference when creating or reviewing scheme assignments.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.settings.scheme-assignments.exercise` |
| Primary verb | `exercise` |
| Primary entity | `settings` |
| Macro family | `dps.settings.settings.exercise` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
