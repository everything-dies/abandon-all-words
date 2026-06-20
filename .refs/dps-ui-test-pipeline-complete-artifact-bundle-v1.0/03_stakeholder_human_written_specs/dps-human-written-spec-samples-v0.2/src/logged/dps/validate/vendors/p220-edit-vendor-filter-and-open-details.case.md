# Slide 220 - Edit Vendor filter and open details

Source slide: DPS User Manual, slide 220.
Runtime candidate: yes.

## What this story demonstrates

Edit vendor filters and open details from the Vendors table.

## Human-written source spec sample

Edit vendor filters and open details from the Vendors table.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Vendors".
Edit a filter if its values need to change.
Add another filter if needed.
Open a vendor details row.
Press "the three-vertical-points menu to display assignment, scheme, and component details".

The Vendors table updates to show the requested vendor details, assignments, schemes, or components.

## Compiler interpretation notes

- Candidate intent: `validate.vendors.edit`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
