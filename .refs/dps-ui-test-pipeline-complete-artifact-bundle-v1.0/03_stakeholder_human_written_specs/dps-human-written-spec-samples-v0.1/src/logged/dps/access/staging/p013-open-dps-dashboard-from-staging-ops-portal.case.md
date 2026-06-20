# Slide 013 - Open DPS Dashboard from staging Ops Portal

Source slide: DPS User Manual, slide 13.
Runtime candidate: yes.

## What this story demonstrates

Open the DPS Dashboard from staging and choose a Global Entity.

## Human-written source spec sample

Open the DPS Dashboard from staging and choose a Global Entity.

Start from the DPS Dashboard with a logged-in user.
Open the DH Ops Portal.
Click "Dynamic Pricing Service Dashboard".
When DPS opens, select the Entity ID from the top-right dropdown.
For Woowa staging, open the Woowa staging entry.
Ignore country selection in staging and use the Global entity dropdown.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `access.staging.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
