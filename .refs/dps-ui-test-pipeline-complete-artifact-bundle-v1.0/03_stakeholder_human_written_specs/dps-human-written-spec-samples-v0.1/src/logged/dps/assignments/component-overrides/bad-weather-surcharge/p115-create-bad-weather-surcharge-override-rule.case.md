# Slide 115 - Create Bad Weather Surcharge Override rule

Source slide: DPS User Manual, slide 115.
Runtime candidate: yes.

## What this story demonstrates

Create a Bad Weather Surcharge Override rule.

## Human-written source spec sample

Create a Bad Weather Surcharge Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Bad Weather Surcharge Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Bad Weather Surcharge Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.bad.weather.surcharge.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
