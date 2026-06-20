# Slide 086 - Create percentage Logistics Fee component

Source slide: DPS User Manual, slide 86.
Runtime candidate: yes.

## What this story demonstrates

Create a percentage Logistics Fee component with optional min and max caps.

## Human-written source spec sample

Create a percentage Logistics Fee component with optional min and max caps.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Logistics Fee".
Fill "Base Component Name" with a unique value like "Sample percentage Logistics Fee".
Choose "Percentage for the type".
Set the desired Logistics Fee value as a percentage of the Basket Value.
(optional) Set the Minimum and Maximum values for the Logistics Fee.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.logistics.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
