# Slide 141 - Campaigns (6/7)

Source slide: DPS User Manual, slide 141.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Campaign.

## Human-written source spec sample

Configure and save a Campaign.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
Select Delivery Fee, Minimum Order Value, or Basket Value Fee components to act as override components for the campaign duration.
Save the campaign.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.campaigns`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
