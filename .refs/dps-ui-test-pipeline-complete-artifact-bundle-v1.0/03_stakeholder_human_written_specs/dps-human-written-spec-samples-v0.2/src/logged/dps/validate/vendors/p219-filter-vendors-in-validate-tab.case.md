# Slide 219 - Filter Vendors in Validate tab

Source slide: DPS User Manual, slide 219.
Runtime candidate: yes.

## What this story demonstrates

Filter vendors and load their assignment, scheme, and component details.

## Human-written source spec sample

Filter vendors and load their assignment, scheme, and component details.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Vendors".
Choose "the Validate tab".
Choose "the Vendors tab".
Click Add Filter to filter vendor based on a selected condition. Multiple filters can be added.
Choose "a reference value according to the selected filter".
Remove a filter if needed.
Load Vendors once a filter(s) is (are) parameterized.

The Vendors table updates to show the requested vendor details, assignments, schemes, or components.

## Compiler interpretation notes

- Candidate intent: `validate.vendors.filter`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
