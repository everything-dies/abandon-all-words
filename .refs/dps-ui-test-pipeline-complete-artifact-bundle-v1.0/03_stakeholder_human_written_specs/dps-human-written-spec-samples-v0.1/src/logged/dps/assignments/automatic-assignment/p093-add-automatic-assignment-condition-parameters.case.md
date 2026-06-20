# Slide 093 - Add Automatic Assignment condition parameters

Source slide: DPS User Manual, slide 93.
Runtime candidate: yes.

## What this story demonstrates

Add location and time-based condition parameters to an Automatic Assignment.

## Human-written source spec sample

Add location and time-based condition parameters to an Automatic Assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
(optional) Add Condition if ASA requires a configuration conditioned by location and/or time.
(if condition is active) In the 'Priority' tab, select a component to associate with the condition(s).
(if condition is active) Add Parameter to add Customer Location and/or Time Recurrence condition(s) Warning:It is possible to add multiple Time Recurrence parameters for detailed time-related configurations.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.add`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
