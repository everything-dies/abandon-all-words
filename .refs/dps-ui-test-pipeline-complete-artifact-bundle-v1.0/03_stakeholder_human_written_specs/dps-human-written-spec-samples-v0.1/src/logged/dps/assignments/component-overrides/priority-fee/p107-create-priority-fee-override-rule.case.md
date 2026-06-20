# Slide 107 - Create Priority Fee Override rule

Source slide: DPS User Manual, slide 107.
Runtime candidate: yes.

## What this story demonstrates

Create a Priority Fee Override rule.

## Human-written source spec sample

Create a Priority Fee Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Priority Fee Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Priority Fee Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The reordered priority list remains visible after saving.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.priority.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
