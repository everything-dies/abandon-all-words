# Slide 096 - Save Automatic Assignment and order priorities

Source slide: DPS User Manual, slide 96.
Runtime candidate: yes.

## What this story demonstrates

Save an Automatic Assignment and adjust condition priority order.

## Human-written source spec sample

Save an Automatic Assignment and adjust condition priority order.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
If necessary, create another priority with Add Condition.
Drag priorities into the desired order.
Verify that priorities at the top take precedence.
Save the automatic assignment.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.save`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
