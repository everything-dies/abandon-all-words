# Slide 184 - Open create Subscriber Experiment flow

Source slide: DPS User Manual, slide 184.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Subscriber Experiment form.

## Human-written source spec sample

Open the create-new Subscriber Experiment form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
Open Experiments.
Choose Subscriber Experiments.
Create a new experiment.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
