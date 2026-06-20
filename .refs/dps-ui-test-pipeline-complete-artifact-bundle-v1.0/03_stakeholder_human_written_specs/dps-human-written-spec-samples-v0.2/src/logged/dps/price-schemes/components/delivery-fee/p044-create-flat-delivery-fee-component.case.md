# Slide 044 - Create flat Delivery Fee component

Source slide: DPS User Manual, slide 44.
Runtime candidate: yes.

## What this story demonstrates

Create a flat Delivery Fee component.

## Human-written source spec sample

Create a flat Delivery Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Delivery Fee".
Fill "Base Component Name" with a unique value like "Sample flat Delivery Fee".
Check the Flat Delivery Fee box.
Fill "Delivery Fee" with a valid amount like "2.50".
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.delivery.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
