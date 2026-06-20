# Slide 152 - Import ASA as Experiment target groups

Source slide: DPS User Manual, slide 152.
Runtime candidate: yes.

## What this story demonstrates

Import an Automatic Assignment as experiment target groups.

## Human-written source spec sample

Import an Automatic Assignment as experiment target groups.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Choose an Automatic Assignment.
Press "Import As".
Select Automatic Assignment Target Groups.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.import.asa.import`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
