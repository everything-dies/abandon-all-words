# Slide 129 - Subscriptions (5/6)

Source slide: DPS User Manual, slide 129.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
When HVA condition is active, select the subject to which the HVA condition applies.
Set whether Number of Orders is less than should be checked.
Fill the Number of Orders threshold when checked.
Set whether Days since first order is less than should be checked.
Fill the Days since first order threshold when checked.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
