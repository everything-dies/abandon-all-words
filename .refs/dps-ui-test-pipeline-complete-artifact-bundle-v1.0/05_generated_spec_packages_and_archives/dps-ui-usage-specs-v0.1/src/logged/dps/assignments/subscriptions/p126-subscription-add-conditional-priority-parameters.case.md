# Subscription - add conditional priority parameters

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 126 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.subscriptions` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Reorder Subscription.

(optional) Add Condition if the Subscription requires a configuration conditioned by location, time, and/or HVA.
(if condition is active) In the 'Priority' tab, select a Component to associate with the condition(s).
(if condition is active) Add Parameter to add Customer Location, Time Recurrence, and/or HVA condition(s) Warning: It is possible to add multiple Time Recurrence parameters.
for detailed time-related configurations.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.subscriptions.reorder` |
| Primary verb | `reorder` |
| Primary entity | `subscription` |
| Macro family | `dps.assignments.subscription.reorder` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
