# Slide 012 - Open DPS Dashboard from production Ops Portal

Source slide: DPS User Manual, slide 12.
Runtime candidate: yes.

## What this story demonstrates

Open the DPS Dashboard from a selected production Ops Portal.

## Human-written source spec sample

Open the DPS Dashboard from a selected production Ops Portal.

Start from the DPS Dashboard with a logged-in user.
Open the Ops Portal for the brand of interest.
Find the Dynamic Pricing Service Dashboard app card.
Open the Dynamic Pricing Service Dashboard.
If access is blocked while connected to VPN, retry without VPN or capture the access-blocked state.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `access.production.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
