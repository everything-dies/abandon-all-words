# Open DPS Dashboard from production Ops Portal

- Source manual: DPS User Manual
- Source slide: 12
- Source type: case
- Runtime candidate: yes
- Baseline: primary strategy v0.9 + DPS samples v0.6

## Intent

Open the DPS Dashboard from a selected production Ops Portal.

## Source spec

Perform this UI micro-story through visible DPS controls and labels.

- Open the Ops Portal for the brand of interest.
- Find the Dynamic Pricing Service Dashboard app card.
- Open the Dynamic Pricing Service Dashboard.
- If access is blocked while connected to VPN, retry without VPN or capture the access-blocked state.

## Expected visible behavior

- The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler hints

- Intent candidate: `access.production.open`
- Source page metadata: `manual.dps.page.012`
- Prefer role, label, and text-based Playwright locators over raw CSS selectors.
- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.
