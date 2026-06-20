# Slide 198 - Enable Switchback test

Source slide: DPS User Manual, slide 198.
Runtime candidate: yes.

## What this story demonstrates

Enable Switchback Test in a Standard or Incentive Experiment.

## Human-written source spec sample

Enable Switchback Test in a Standard or Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose the Switchback testing flow.
Open a Standard or Incentive Experiment configuration.
Activate Switchback Test.
Confirm that Parent Vertical is not selectable for the Switchback test.
Confirm that the test requires 100% of the population for each variant.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.switchback.enable`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
