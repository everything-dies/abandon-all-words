# Slide 063 - Create Basket Value delivery deal component

Source slide: DPS User Manual, slide 63.
Runtime candidate: yes.

## What this story demonstrates

Create a Basket Value based delivery deal component.

## Human-written source spec sample

Create a Basket Value based delivery deal component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Basket Value".
Fill "Base Component Name" with a unique value like "Sample Basket Value delivery deal".
Define Basket Value ranges and associate each range to a Delivery Fee Surcharge/Discount.
Add More Values if more range(s) is (are) needed.
Remove to drop a range and its associated Surchage/Discount.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.basket.value.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
