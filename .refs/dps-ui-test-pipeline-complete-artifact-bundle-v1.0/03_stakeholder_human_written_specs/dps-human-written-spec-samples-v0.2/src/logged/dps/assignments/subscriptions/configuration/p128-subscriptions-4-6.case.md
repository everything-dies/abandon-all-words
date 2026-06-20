# Slide 128 - Subscriptions (4/6)

Source slide: DPS User Manual, slide 128.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
