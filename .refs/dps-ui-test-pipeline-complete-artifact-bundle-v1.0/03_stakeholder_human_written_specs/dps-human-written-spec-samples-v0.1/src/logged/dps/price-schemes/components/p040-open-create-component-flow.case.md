# Slide 040 - Open create component flow

Source slide: DPS User Manual, slide 40.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new-component form for a selected component type.

## Human-written source spec sample

Open the create-new-component form for a selected component type.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Open Price Schemes.
Open Components.
Choose the component type of interest.
Create a new component.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
