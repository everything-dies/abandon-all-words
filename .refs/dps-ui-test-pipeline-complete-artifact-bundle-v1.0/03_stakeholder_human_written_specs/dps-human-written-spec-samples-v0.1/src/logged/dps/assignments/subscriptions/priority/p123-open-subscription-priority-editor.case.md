# Slide 123 - Open Subscription priority editor

Source slide: DPS User Manual, slide 123.
Runtime candidate: yes.

## What this story demonstrates

Open the priority editor for subscription rules.

## Human-written source spec sample

Open the priority editor for subscription rules.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
Open Subscriptions.
Click Edit Priority.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.priority.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
