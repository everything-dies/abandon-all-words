# Slide 224 - Inspect DPS Validator output

Source slide: DPS User Manual, slide 224.
Runtime candidate: yes.

## What this story demonstrates

Inspect fee details, assignment origins, IDs, and JSON after validator calculation.

## Human-written source spec sample

Inspect fee details, assignment origins, IDs, and JSON after validator calculation.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Validator".
Run the validator calculation.
Review Delivery Fee, Service Fee, and Minimum Order Value sections.
Review the assignments that contributed each fee.
Review any applied Payment Method Fee override.
Press "each displayed ID to open its setup".
Open or download the attached JSON for detailed information.

Fee details, contributing assignments, IDs, and JSON are visible after calculation.

## Compiler interpretation notes

- Candidate intent: `validate.validator.inspect`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
