# Slide 197 - Open create Switchback test flow

Source slide: DPS User Manual, slide 197.
Runtime candidate: yes.

## What this story demonstrates

Open the experiment form used to create a Switchback test.

## Human-written source spec sample

Open the experiment form used to create a Switchback test.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose the Switchback testing flow.
Open Experiments.
Choose Standard Experiments or Incentive Experiments.
Create a new experiment.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.switchback.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
