# Slide 174 - Incentive Experiments (3/10)

Source slide: DPS User Manual, slide 174.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
Set the Number of Variations for the experiment.
Set Total Participant Share.
Check Is Incentive for Control or Variant records that should return strikethrough incentive prices.
Ensure at least one variant is marked as incentive.
Optionally select an ASA to import configuration from.
Press "Import after selecting an ASA".

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
