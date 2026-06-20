# Slide 073 - Create Saver Fee component

Source slide: DPS User Manual, slide 73.
Runtime candidate: yes.

## What this story demonstrates

Create a Saver Fee component.

## Human-written source spec sample

Create a Saver Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Saver Fee".
Fill "Base Component Name" with a unique value like "Sample Saver Fee".
Set the desired Saver Fee calculated as a percentage of Distance Based Delivery Fee.
(optional) Set Minimum and Maximum Saver Fee values.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.saver.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
