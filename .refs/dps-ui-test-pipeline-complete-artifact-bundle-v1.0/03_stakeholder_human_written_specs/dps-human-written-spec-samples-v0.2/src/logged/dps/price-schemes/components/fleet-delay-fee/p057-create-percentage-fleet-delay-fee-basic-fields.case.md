# Slide 057 - Create percentage Fleet Delay Fee - basic fields

Source slide: DPS User Manual, slide 57.
Runtime candidate: yes.

## What this story demonstrates

Start a percentage Fleet Delay Fee component.

## Human-written source spec sample

Start a percentage Fleet Delay Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Fleet Delay".
Fill "Base Component Name" with a unique value like "Sample percentage Fleet Delay Fee basic".
Choose "Percentage for the type".
(optional) Input range(s) for Surcharge and/or Discount. These will make sure that the total Surcharge or Discount will remain within this range no matter the percentage applied.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.fleet.delay.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
