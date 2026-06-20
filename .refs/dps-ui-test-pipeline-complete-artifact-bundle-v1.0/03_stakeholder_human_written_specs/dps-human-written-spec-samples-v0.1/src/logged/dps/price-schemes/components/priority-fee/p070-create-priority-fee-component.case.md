# Slide 070 - Create Priority Fee component

Source slide: DPS User Manual, slide 70.
Runtime candidate: yes.

## What this story demonstrates

Create a Priority Fee component.

## Human-written source spec sample

Create a Priority Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Priority Fee".
Fill "Base Component Name" with a unique value like "Sample Priority Fee".
Set the desired Priority Fee as a percentage of DBDF + Fleet Delay.
(optional) Set Minimum and Maximum Priority Fee values.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The reordered priority list remains visible after saving.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.priority.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
