# Slide 102 - Open Component Override priority editor

Source slide: DPS User Manual, slide 102.
Runtime candidate: yes.

## What this story demonstrates

Open the priority editor for component overrides.

## Human-written source spec sample

Open the priority editor for component overrides.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Select a component override.
Press "Edit Priority".

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.priority.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
