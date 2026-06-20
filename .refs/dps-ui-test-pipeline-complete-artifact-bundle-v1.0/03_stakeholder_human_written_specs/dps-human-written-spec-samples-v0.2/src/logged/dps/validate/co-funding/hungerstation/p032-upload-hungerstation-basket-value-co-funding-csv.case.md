# Slide 032 - Upload HungerStation basket-value co-funding CSV

Source slide: DPS User Manual, slide 32.
Runtime candidate: yes.

## What this story demonstrates

Upload a basket-value co-funding CSV from the Validate tab.

## Human-written source spec sample

Upload a basket-value co-funding CSV from the Validate tab.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open the Validate tab.
Open the Co-Funding menu.
Download the template CSV.
Fill the CSV fields and save the file.
Choose the saved CSV file.
Upload the CSV file when the file is complete and loaded properly.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The visible UI state matches the described user action.

## Compiler interpretation notes

- Candidate intent: `validate.co.funding.hungerstation.upload`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
