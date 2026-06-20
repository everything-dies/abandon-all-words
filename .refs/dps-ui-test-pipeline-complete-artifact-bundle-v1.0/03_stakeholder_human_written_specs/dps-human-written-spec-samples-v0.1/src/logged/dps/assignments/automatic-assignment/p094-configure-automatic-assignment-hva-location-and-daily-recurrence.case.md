# Slide 094 - Configure Automatic Assignment HVA, location, and daily recurrence

Source slide: DPS User Manual, slide 94.
Runtime candidate: yes.

## What this story demonstrates

Configure HVA, customer location, and daily time recurrence for an Automatic Assignment.

## Human-written source spec sample

Configure HVA, customer location, and daily time recurrence for an Automatic Assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
When conditions are active, select a High Value Action if required.
When customer location is active, select a location in the Customer Location tab.
When time recurrence is active, select Repeat Daily.
Set the daily Start Time and End Time.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
