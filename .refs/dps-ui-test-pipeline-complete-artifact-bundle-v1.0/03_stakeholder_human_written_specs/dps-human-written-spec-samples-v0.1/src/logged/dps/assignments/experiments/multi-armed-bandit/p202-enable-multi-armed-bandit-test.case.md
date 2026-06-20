# Slide 202 - Enable Multi-Armed Bandit test

Source slide: DPS User Manual, slide 202.
Runtime candidate: yes.

## What this story demonstrates

Enable Multi-Armed Bandit mode in a Standard or Incentive Experiment.

## Human-written source spec sample

Enable Multi-Armed Bandit mode in a Standard or Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Open an experiment that supports Multi-Armed Bandit settings.
Open a Standard or Incentive Experiment configuration.
Select an Experiment Objective.
Enable Multi-Armed Bandit.
Confirm that variant share behavior is driven by the selected objective.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.multi.armed.bandit.enable`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
