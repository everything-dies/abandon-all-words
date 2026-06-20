# Slide 167 - Standard Experiments (8/8)

Source slide: DPS User Manual, slide 167.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Standard Experiment.

## Human-written source spec sample

Configure and save a Standard Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Standard Experiments".
Add another Target Group if needed.
Save the experiment.
To stop an experiment later, toggle Activate Experiment off and save the experiment.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.standard.standard`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
