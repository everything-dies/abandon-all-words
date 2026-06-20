# Slide 173 - Incentive Experiments (2/10)

Source slide: DPS User Manual, slide 173.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
Choose "AB Test".
Choose "Zones for the experiment".
(optional) Select Parent Verticals for the experiment.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
