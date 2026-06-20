# Slide 222 - Open DPS Validator

Source slide: DPS User Manual, slide 222.
Runtime candidate: yes.

## What this story demonstrates

Open the DPS Validator and reach the input form.

## Human-written source spec sample

Open the DPS Validator and reach the input form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Validator".
Open the Validate tab.
Click Validator.
Add Customer, Subscription, and Order Details.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `validate.validator.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
