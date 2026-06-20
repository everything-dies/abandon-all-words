# Slide 126 - Subscriptions (2/6)

Source slide: DPS User Manual, slide 126.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
(optional) Add Condition if the Subscription requires a configuration conditioned by location, time, and/or HVA.
(if condition is active) In the 'Priority' tab, select a Component to associate with the condition(s).
(if condition is active) Add Parameter to add Customer Location, Time Recurrence, and/or HVA condition(s) Warning:It is possible to add multiple Time Recurrence parameters for detailed time-related configurations.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
