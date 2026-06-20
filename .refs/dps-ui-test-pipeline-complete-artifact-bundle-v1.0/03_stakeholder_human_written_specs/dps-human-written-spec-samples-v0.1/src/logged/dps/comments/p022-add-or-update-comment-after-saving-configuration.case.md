# Slide 022 - Add or update comment after saving configuration

Source slide: DPS User Manual, slide 22.
Runtime candidate: yes.

## What this story demonstrates

Add a free-text comment from the save prompt after saving a component or assignment.

## Human-written source spec sample

Add a free-text comment from the save prompt after saving a component or assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Save a component or assignment configuration.
Wait for the save comment prompt to appear.
Fill the comment field with a concise reason for the change.
Save the comment prompt.
Search for the comment text from DPS search.
When the save-comment prompt appears, write a short reason for the change.

The visible UI state matches the described user action.

## Compiler interpretation notes

- Candidate intent: `comments.add`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
