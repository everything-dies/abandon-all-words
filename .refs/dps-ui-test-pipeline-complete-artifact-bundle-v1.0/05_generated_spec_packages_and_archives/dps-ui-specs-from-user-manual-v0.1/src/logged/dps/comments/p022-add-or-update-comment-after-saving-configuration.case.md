# Add or update comment after saving configuration

- Source manual: DPS User Manual
- Source slide: 22
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Add a free-text comment from the save prompt after saving a component or assignment.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Save a component or assignment configuration.
- Wait for the save comment prompt to appear.
- Fill the comment field with a concise reason for the change.
- Save the comment prompt.
- Search for the comment text from DPS search.

## Expected visible behavior

- The visible UI state matches the described user action.

## Compiler hints

- Intent candidate: `comments.add`
- Source page metadata: `manual.dps.page.022`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
