# Slide 014 - Select country and Global Entity

Source slide: DPS User Manual, slide 14.
Runtime candidate: yes.

## What this story demonstrates

Select the country and Global Entity that will own subsequent DPS configurations.

## Human-written source spec sample

Select the country and Global Entity that will own subsequent DPS configurations.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Select the country of interest from the Country dropdown menu.
Select the Global Entity ID from the top-right dropdown menu.
Confirm that subsequent Price Scheme, Campaign, Automatic Assignment, Experiment, Subscription, and Optimization changes are associated with the selected Global Entity.

The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler interpretation notes

- Candidate intent: `access.entity.selection.select`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
