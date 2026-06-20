# Slide 155 - Configure Price Elasticity rounding logic

Source slide: DPS User Manual, slide 155.
Runtime candidate: yes.

## What this story demonstrates

Complete ASA import settings for a price elasticity test.

## Human-written source spec sample

Complete ASA import settings for a price elasticity test.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Choose "Round Logic Rule to be applied on Variants based on the percentage defined in the previous steps".
Set Minimum and Maximum: result values located out of the set scope, will round to the closest Minimum or Maximum.
Select the Rounding Resolution: the result value will be rounded towards the set Rounding Resolution.
Set Post-Rounding Reduction: a value applied as a subtraction to the result value.
Press "Import Variations once setup is complete".

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.import.asa.price.elasticity.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
