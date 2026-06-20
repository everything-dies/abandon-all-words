# Slide 007 - Request DPS Dashboard production access - namespace and permissions

Source slide: DPS User Manual, slide 7.
Runtime candidate: no - stakeholder/reference only.

## What this story demonstrates

Complete the production access request with valid namespace and permission selections.

## Human-written source spec sample

Complete the production access request with valid namespace and permission selections.

For this case only, use the external access-request wizard instead of the DPS Dashboard.
Request GLOBAL as the first namespace.
Add each entity namespace of interest with "+ Namespace".
Do not select ALL as a namespace.
Select either read or write permission.
Fill the reason field.
Continue to review.
Review the request.
Request access when the information is correct.

The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler interpretation notes

- Candidate intent: `external.access.request.production.request`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
