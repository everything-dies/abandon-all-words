# Slide 201 - Open create Multi-Armed Bandit test flow

Source slide: DPS User Manual, slide 201.
Runtime candidate: yes.

## What this story demonstrates

Open the experiment form used to create a Multi-Armed Bandit test.

## Human-written source spec sample

Open the experiment form used to create a Multi-Armed Bandit test.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Open an experiment that supports Multi-Armed Bandit settings.
Open Experiments.
Choose Standard Experiments or Incentive Experiments.
Create a new experiment.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.multi.armed.bandit.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
