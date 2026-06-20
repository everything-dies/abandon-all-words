# Slide 154 - Experiment: Import Automatic Assignment for Price Elasticity test (2/3)

Source slide: DPS User Manual, slide 154.
Runtime candidate: yes.

## What this story demonstrates

Complete ASA import settings for a price elasticity test.

## Human-written source spec sample

Complete ASA import settings for a price elasticity test.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Set up the percentage for each Variant as a ratio of Control.
Press "Continue To Rounding Logic".

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.import.asa.price.elasticity.experiment`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
