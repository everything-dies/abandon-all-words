# Slide 059 - Create absolute Fleet Delay Fee

Source slide: DPS User Manual, slide 59.
Runtime candidate: yes.

## What this story demonstrates

Create an absolute Fleet Delay Fee component.

## Human-written source spec sample

Create an absolute Fleet Delay Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Fleet Delay".
Fleet Delay Fee Absolute Type.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.fleet.delay.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
