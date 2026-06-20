# Slide 136 - Campaigns (1/7)

Source slide: DPS User Manual, slide 136.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Campaign.

## Human-written source spec sample

Configure and save a Campaign.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
When the configuration is ready, do not forget to toggle Activate Campaign ON.
Fill "Campaign Name" with a unique value like "Sample Campaigns".
(optional) Set a Priority to the Campaign.
Set Start Date and End Date for defining the duration of the campaign.
(optional) Add Parameter if the campaign is based on HVA, Customer Location and/or Time Recurrence.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.campaigns`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
