# Slide 050 - Create drive distance or drive time MOV component

Source slide: DPS User Manual, slide 50.
Runtime candidate: yes.

## What this story demonstrates

Create a distance- or time-dependent Minimum Order Value component.

## Human-written source spec sample

Create a distance- or time-dependent Minimum Order Value component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Minimum Order Value".
Fill "Base Component Name" with a unique value like "Sample drive distance or drive time".
Activate Fleet Delay to setup a MOV adjustment per Distance/Time Segment based on a Fleet Delay time.
Input Drive Time/Distance thresholds with the Minimum Order Value corresponding to said threshold.
Press "Add Drive Distance/Time Interval if additional Drive Time/Drive Distance thresholds are needed".
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.minimum.order.value.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
