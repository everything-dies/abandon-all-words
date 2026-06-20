# Slide 172 - Incentive Experiments (1/10)

Source slide: DPS User Manual, slide 172.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
When the configuration is ready, do not forget to toggle Activate Experiment ON.
Fill "Experiment Name" with a unique value like "Sample Incentive Experiments".
Fill "Experiment Hypothesis" with a short explanation of what this experiment should prove.
Choose "an Experiment Objective".

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
