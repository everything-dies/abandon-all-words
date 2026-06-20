# Slide 206 - Leave component fields empty for Partial Experiment

Source slide: DPS User Manual, slide 206.
Runtime candidate: yes.

## What this story demonstrates

Configure a Partial Experiment by leaving selected component fields empty.

## Human-written source spec sample

Configure a Partial Experiment by leaving selected component fields empty.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open an experiment target group with component fields.
Leave the desired component fields empty.
Confirm that undefined components will be filled from a lower assignment layer.
Use a zero-value component if the intention is to explicitly exclude a component.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.partial.leave`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
