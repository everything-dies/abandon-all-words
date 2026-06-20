# Slide 088 - Open component requirements matrix for scheme assignments

Source slide: DPS User Manual, slide 88.
Runtime candidate: yes.

## What this story demonstrates

Open the matrix that explains which components are required by each scheme assignment.

## Human-written source spec sample

Open the matrix that explains which components are required by each scheme assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
In DPS select settings on top left corner that is before the global entity id.
This provides a clear overview of the requirements of each component (columns) within all scheme assignments (rows). It's a helpful reference when creating or reviewing scheme assignments.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.component.requirements.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
