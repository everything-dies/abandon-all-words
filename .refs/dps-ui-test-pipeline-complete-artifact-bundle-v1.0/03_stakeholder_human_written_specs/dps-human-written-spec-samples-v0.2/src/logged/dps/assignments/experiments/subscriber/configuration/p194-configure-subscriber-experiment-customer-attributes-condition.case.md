# Slide 194 - Configure Subscriber Experiment customer attributes condition

Source slide: DPS User Manual, slide 194.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
Under Conditions, add the Customer Attributes parameter.
Select one or more attributes.
Select Range or Exact.
Fill From and To values, or fill the exact value.
Select values to target.
Check Include Null Values if users with no attribute value should be included.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
