# Slide 048 - Select Minimum Order Value type

Source slide: DPS User Manual, slide 48.
Runtime candidate: yes.

## What this story demonstrates

Choose the Minimum Order Value type before configuring the component.

## Human-written source spec sample

Choose the Minimum Order Value type before configuring the component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Minimum Order Value".
Open the Minimum Order Value component create form.
Open the MOV Type selector.
Choose one MOV type: Drive Distance Dependent, Drive Time Dependent, Fleet Delay Dependent, or Flat MOV.
Confirm that the form displays the fields for the selected MOV type.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.minimum.order.value.select`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
