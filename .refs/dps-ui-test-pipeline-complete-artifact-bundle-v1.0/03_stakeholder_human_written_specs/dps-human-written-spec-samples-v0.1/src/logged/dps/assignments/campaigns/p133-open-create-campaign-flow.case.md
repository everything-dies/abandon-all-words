# Slide 133 - Open create Campaign flow

Source slide: DPS User Manual, slide 133.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Campaign form.

## Human-written source spec sample

Open the create-new Campaign form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
Open Campaigns.
Create a new campaign.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
