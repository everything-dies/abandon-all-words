# Slide 058 - Create percentage Fleet Delay Fee - thresholds

Source slide: DPS User Manual, slide 58.
Runtime candidate: yes.

## What this story demonstrates

Configure distance/time and fleet-delay thresholds for a percentage Fleet Delay Fee.

## Human-written source spec sample

Configure distance/time and fleet-delay thresholds for a percentage Fleet Delay Fee.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Fleet Delay".
(optional) Import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful when creating similar component setup.
Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest.
Set Drive Distance range and Add More Intervals if needed.
Set Fleet Delay Thresholds and Add More Intervals if needed.
Set Delivery Fee Surcharge/Discount Percentage value for each Minute or Kilometer range(s).
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.fleet.delay.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
