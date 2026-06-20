# View DPS comments on listing and configuration pages

- Source manual: DPS User Manual
- Source slide: 21
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Verify that comments added to components or assignments are visible in the listing tooltip and configuration page.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open a component or assignment that already has a comment.
- Hover or focus the comment indicator on the listing page.
- Open the component or assignment configuration page.
- Review the comment field on the configuration page.

## Expected visible behavior

- The visible UI state matches the described user action.

## Compiler hints

- Intent candidate: `comments.view`
- Source page metadata: `manual.dps.page.021`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
