# Slide 101 - Open create Component Override flow

Source slide: DPS User Manual, slide 101.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Component Override form.

## Human-written source spec sample

Open the create-new Component Override form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Open Automatic Assignments.
Select the component type to override.
Create a new override.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
