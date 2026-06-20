# Slide 009 - Request DPS Dashboard staging access - namespace and permissions

Source slide: DPS User Manual, slide 9.
Runtime candidate: no - stakeholder/reference only.

## What this story demonstrates

Complete the staging access request with the GLOBAL namespace and the required permission.

## Human-written source spec sample

Complete the staging access request with the GLOBAL namespace and the required permission.

For this case only, use the external access-request wizard instead of the DPS Dashboard.
Add the namespace GLOBAL for staging access.
Do not use another namespace for staging access.
Select either read or write permission.
Fill the reason field.
Continue to review.
Review the request.
Request access when the information is correct.

The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler interpretation notes

- Candidate intent: `external.access.request.staging.request`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
