# Slide 006 - Request DPS Dashboard production access - start request

Source slide: DPS User Manual, slide 6.
Runtime candidate: no - stakeholder/reference only.

## What this story demonstrates

Request production access for the DPS Dashboard through the access request wizard.

## Human-written source spec sample

Request production access for the DPS Dashboard through the access request wizard.

For this case only, use the external access-request wizard instead of the DPS Dashboard.
Open the Service Desk application access request form.
Continue from the welcome page.
Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".
Continue to attributes.
Start the attributes step so namespaces can be selected.

The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler interpretation notes

- Candidate intent: `external.access.request.production.request`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
