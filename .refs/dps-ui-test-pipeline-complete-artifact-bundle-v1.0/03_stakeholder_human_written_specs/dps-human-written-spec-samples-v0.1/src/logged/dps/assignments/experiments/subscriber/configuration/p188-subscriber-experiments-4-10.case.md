# Slide 188 - Subscriber Experiments (4/10)

Source slide: DPS User Manual, slide 188.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
Add a filter for vendors.
Fill values according to the selected filter type.
Optionally add a parameter for HVA, Customer Location, or Time Recurrence.
If Customer Location is active, select customer locations.
Select Co-Funding Mode: Uniform Across Variants or Inherit Vendor Level Co-Funding.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.subscriber`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
