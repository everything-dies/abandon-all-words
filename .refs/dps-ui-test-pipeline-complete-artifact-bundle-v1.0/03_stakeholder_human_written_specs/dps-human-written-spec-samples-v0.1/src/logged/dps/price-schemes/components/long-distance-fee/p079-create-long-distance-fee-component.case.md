# Slide 079 - Create Long Distance Fee component

Source slide: DPS User Manual, slide 79.
Runtime candidate: yes.

## What this story demonstrates

Create a Long Distance Fee component.

## Human-written source spec sample

Create a Long Distance Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Long Distance Fee".
Fill "Base Component Name" with a unique value like "Sample Long Distance Fee".
Select either "Drive Distance (Kilometers)" or "Drive Time (Minutes)" for this sample.
Fill at least one distance or time threshold and the matching Delivery Fee.
Input Fee for the desired Drive Distance or Drive Time tier.
Add another interval when the story needs more threshold rows.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.long.distance.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
