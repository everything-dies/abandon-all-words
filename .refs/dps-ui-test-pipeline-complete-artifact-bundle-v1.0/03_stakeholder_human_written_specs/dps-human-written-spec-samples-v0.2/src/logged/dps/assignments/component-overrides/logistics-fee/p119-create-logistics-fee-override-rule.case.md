# Slide 119 - Create Logistics Fee Override rule

Source slide: DPS User Manual, slide 119.
Runtime candidate: yes.

## What this story demonstrates

Create a Logistics Fee Override rule.

## Human-written source spec sample

Create a Logistics Fee Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Logistics Fee Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
(optional) Add Condition for customer according to your needs.
Save the Logistics Fee Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.logistics.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
