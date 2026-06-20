# Slide 021 - View DPS comments on listing and configuration pages

Source slide: DPS User Manual, slide 21.
Runtime candidate: yes.

## What this story demonstrates

Verify that comments added to components or assignments are visible in the listing tooltip and configuration page.

## Human-written source spec sample

Verify that comments added to components or assignments are visible in the listing tooltip and configuration page.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open a component or assignment that already has a comment.
Hover or focus the comment indicator on the listing page.
Open the component or assignment configuration page.
Review the comment field on the configuration page.

The visible UI state matches the described user action.

## Compiler interpretation notes

- Candidate intent: `comments.view`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
