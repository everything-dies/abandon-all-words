# Slide 125 - Subscriptions (1/6)

Source slide: DPS User Manual, slide 125.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
Fill "Subscription Rule Name" with a unique value like "Sample Subscriptions".
(optional) Set a Priority to the Subscription.
Add Filter to select the vendor(s) to be associated with the Subscription.
(optional) Adjust the Co-funding cursor to define the benefit's funding share.
Select component(s) to be associated with the filtered vendor(s).

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
