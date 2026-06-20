# Slide 067 - Create percentage Service Fee component

Source slide: DPS User Manual, slide 67.
Runtime candidate: yes.

## What this story demonstrates

Create a percentage Service Fee component with optional min and max caps.

## Human-written source spec sample

Create a percentage Service Fee component with optional min and max caps.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Service Fee".
Fill "Base Component Name" with a unique value like "Sample percentage Service Fee".
Choose "Percentage for the type".
Set the desired Service Fee value as a percentage of the Basket Value.
(optional) Set the Minimum and Maximum values for the Service Fee.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.service.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
