# Slide 085 - Create absolute Logistics Fee component

Source slide: DPS User Manual, slide 85.
Runtime candidate: yes.

## What this story demonstrates

Create an absolute Logistics Fee component.

## Human-written source spec sample

Create an absolute Logistics Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Logistics Fee".
Fill "Base Component Name" with a unique value like "Sample absolute Logistics Fee".
Choose "Absolute for the type".
Fill "Logistics Fee" with a valid amount like "1.25".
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
