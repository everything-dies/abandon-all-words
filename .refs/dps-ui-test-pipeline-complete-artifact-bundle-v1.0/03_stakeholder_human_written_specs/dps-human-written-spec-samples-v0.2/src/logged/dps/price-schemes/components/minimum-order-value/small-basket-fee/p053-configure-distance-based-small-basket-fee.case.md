# Slide 053 - Configure distance-based Small Basket Fee

Source slide: DPS User Manual, slide 53.
Runtime candidate: yes.

## What this story demonstrates

Configure a distance-based Small Basket Fee on a Minimum Order Value component.

## Human-written source spec sample

Configure a distance-based Small Basket Fee on a Minimum Order Value component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Minimum Order Value".
Activate the Distance Based SBF toggle.
Set a: - Soft MOV: basket value to reach for allowing an order - Hard MOV: lowest allowed basket value - Small Basket Fee Cap: maximum value that can be added to reach the MOV.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.minimum.order.value.small.basket.fee.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
