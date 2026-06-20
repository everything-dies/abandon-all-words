# Slide 092 - Configure Automatic Assignment basics

Source slide: DPS User Manual, slide 92.
Runtime candidate: yes.

## What this story demonstrates

Configure the basic fields, target metric, vendor filters, and components for an Automatic Assignment.

## Human-written source spec sample

Configure the basic fields, target metric, vendor filters, and components for an Automatic Assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
Fill "Assignment Name" with a unique value like "Sample Automatic Assignment basics".
(optional) Set a Priority to the ASA.
(optional) Select a Target Metric and set a Target value or metric to the ASA.
Add Filter to select the vendor(s) to be associated with the ASA.
Select components to be associated with the filtered vendor(s).

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
