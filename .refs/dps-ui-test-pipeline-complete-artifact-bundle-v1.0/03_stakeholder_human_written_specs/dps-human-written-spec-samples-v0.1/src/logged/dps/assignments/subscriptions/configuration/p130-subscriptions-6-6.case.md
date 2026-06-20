# Slide 130 - Subscriptions (6/6)

Source slide: DPS User Manual, slide 130.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
Create another priority with Add Condition if needed.
Drag priorities into the desired order.
Confirm that higher priorities appear above lower priorities.
Save the subscription rule.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
