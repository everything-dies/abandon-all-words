# Slide 124 - Reorder Subscription priority

Source slide: DPS User Manual, slide 124.
Runtime candidate: yes.

## What this story demonstrates

Reorder subscription rules and save the changes.

## Human-written source spec sample

Reorder subscription rules and save the changes.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
Drag a subscription rule to the desired priority rank.
Save the priority changes.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The reordered priority list remains visible after saving.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.priority.reorder`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
