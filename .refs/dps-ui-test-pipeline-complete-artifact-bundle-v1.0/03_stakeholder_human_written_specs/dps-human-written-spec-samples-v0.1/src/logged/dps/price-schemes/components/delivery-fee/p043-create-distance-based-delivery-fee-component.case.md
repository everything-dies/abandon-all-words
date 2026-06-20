# Slide 043 - Create distance-based Delivery Fee component

Source slide: DPS User Manual, slide 43.
Runtime candidate: yes.

## What this story demonstrates

Create a distance-based Delivery Fee component.

## Human-written source spec sample

Create a distance-based Delivery Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Delivery Fee".
Fill "Base Component Name" with a unique value like "Sample distance based Delivery Fee".
Select either "Drive Distance (Kilometers)" or "Drive Time (Minutes)" for this sample.
Fill at least one distance or time threshold and the matching Delivery Fee.
Add another interval when the story needs more threshold rows.
Remove an interval when the story covers deleting an unwanted threshold.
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
