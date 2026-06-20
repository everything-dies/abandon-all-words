# Payment Method Fee Override - configure vendor-targeted override

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 117 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.component-overrides.specific-components` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Payment Method Fee Override.

Set a meaningful Payment Method Fee Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with.
the Override.
Press Save Payment Method Fee Override or Cancel to finalise and record or to drop the Override configuration.
The saved confirmation, save-comment prompt, or saved record should be visible.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.component-overrides.specific-components.configure` |
| Primary verb | `configure` |
| Primary entity | `payment-method-fee-override` |
| Macro family | `dps.assignments.payment-method-fee-override.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
