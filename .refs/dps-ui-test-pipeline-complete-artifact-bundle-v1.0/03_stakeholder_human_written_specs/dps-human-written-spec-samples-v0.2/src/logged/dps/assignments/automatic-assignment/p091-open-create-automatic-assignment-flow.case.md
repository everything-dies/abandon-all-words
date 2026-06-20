# Slide 091 - Open create Automatic Assignment flow

Source slide: DPS User Manual, slide 91.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Automatic Assignment form.

## Human-written source spec sample

Open the create-new Automatic Assignment form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
Automatic Assignments.
Create New Assignment.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
