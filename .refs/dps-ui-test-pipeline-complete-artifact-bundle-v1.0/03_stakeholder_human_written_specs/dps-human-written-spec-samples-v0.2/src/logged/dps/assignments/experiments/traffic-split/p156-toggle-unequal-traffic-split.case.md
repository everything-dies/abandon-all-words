# Slide 156 - Toggle unequal traffic split

Source slide: DPS User Manual, slide 156.
Runtime candidate: yes.

## What this story demonstrates

Enable or disable unequal traffic split for an experiment.

## Human-written source spec sample

Enable or disable unequal traffic split for an experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open the experiment configuration.
Toggle unequal traffic split on or off according to the experiment risk profile.
Confirm that participant share controls reflect the selected split mode.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.traffic.split.toggle`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
