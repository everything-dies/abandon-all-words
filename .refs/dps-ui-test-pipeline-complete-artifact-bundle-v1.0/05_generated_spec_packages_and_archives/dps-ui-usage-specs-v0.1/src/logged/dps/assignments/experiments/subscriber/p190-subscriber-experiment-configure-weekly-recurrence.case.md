# Subscriber Experiment - configure weekly recurrence

| Field | Value |
| --- | --- |
| Source | DPS User Manual |
| Source slide | 190 |
| Draft status | Generated from manual usage instructions |
| Area | assignments |
| Domain candidate | `dps.assignments.experiments.subscriber` |

## Human-language source spec

Use the inherited logged-in DPS write context unless a child context explicitly overrides it.
Use a unique name when creating or editing a saved configuration.

Configure Subscriber Experiment.

(if condition is active) Select Repeat Weekly for configuring Time Recurrence that happens on a constant weekly basis.
(if condition is active) Toggle All Day ON if the configuration is for a full day. Toggle All Day OFF if the configuration requires time of the day adjustments.
(if condition is active) Set a Start Time and a End Time.
for the Weekly configuration if All Day toggle is OFF.
Select the day(s) of the week in Repeat on for the Weekly based Time Recurrence.

## Compiler interpretation sketch

| Slot | Candidate |
| --- | --- |
| Intent tuple | `dps.assignments.experiments.subscriber.configure` |
| Primary verb | `configure` |
| Primary entity | `subscriber-experiment` |
| Macro family | `dps.assignments.subscriber-experiment.configure` |
| UI level | Concrete user-visible UI micro-story |
| Selector rule | Prefer visible labels, roles, table text, menu names, and accessible names. Do not use DOM/CSS implementation selectors in the source spec. |

## Notes for reviewers

- This is a draft source spec generated from the manual. Domain owners should refine vocabulary, example values, and expected assertions before enabling it in a health suite.
- Keep the author-facing text concrete enough to describe UI interaction, but avoid implementation details such as CSS selectors, React component names, network calls, or fixed sleeps.
