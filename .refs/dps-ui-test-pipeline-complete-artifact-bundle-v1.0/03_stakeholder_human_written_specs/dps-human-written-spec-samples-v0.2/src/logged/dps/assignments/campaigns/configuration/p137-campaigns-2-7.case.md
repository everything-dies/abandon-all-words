# Slide 137 - Campaigns (2/7)

Source slide: DPS User Manual, slide 137.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Campaign.

## Human-written source spec sample

Configure and save a Campaign.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
(if condition is active) Select a Location in the Customer Location tab if the Parameter is active.
(if condition is active) Select Repeat Daily for configuring Time Recurrence that happens on a constant daily basis.
(if condition is active) Set a Start Time and a End Time for the Daily configuration.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.campaigns`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
