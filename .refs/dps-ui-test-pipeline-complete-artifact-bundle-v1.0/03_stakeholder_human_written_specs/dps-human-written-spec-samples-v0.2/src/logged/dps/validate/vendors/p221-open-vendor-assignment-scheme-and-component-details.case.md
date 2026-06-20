# Slide 221 - Open vendor assignment, scheme, and component details

Source slide: DPS User Manual, slide 221.
Runtime candidate: yes.

## What this story demonstrates

Open assignment, scheme, and component details from a vendor validation result.

## Human-written source spec sample

Open assignment, scheme, and component details from a vendor validation result.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Vendors".
Review Assignment Type ordered by priority hierarchy.
Press "an Assignment Name to display the vendor assignment".
Review any displayed condition such as time condition, high value action, or customer location.
Press "a Scheme or Component to display the vendor scheme or component".

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `validate.vendors.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
