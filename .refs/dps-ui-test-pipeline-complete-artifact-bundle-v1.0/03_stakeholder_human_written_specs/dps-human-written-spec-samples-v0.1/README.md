# DPS human-written UI spec samples

This package is intended for stakeholder review.

It contains sample human-language source specs derived from the uploaded `DPS User Manual`. The selected slides are the ones that describe how a user interacts with the DPS app or a closely related setup surface: open a dashboard, select an entity, create or edit components, configure assignments, upload files, inspect vendors, or run the DPS Validator.

## What this package is

- Human-written style examples for the future Vite plugin source API.
- Concrete UI micro-stories using visible labels such as fields, tabs, buttons, rows, menus, dialogs, and notifications.
- Source sugar that a build-time compiler could later turn into Gherkin/Cucumber/Playwright artifacts.

## What this package is not

- It is not generated Gherkin.
- It is not Playwright code.
- It is not ready-to-run automation.
- It is not a promise that every slide maps one-to-one to an executable test.

## Counts

- Source slides represented: 121.
- Runtime-candidate case files: 114.
- Context/vocabulary fragments: 3.

## Recommended stakeholder reading order

1. `STAKEHOLDER_PREVIEW.md` for a curated impression.
2. `ALL_SPECS_BY_SLIDE.md` for the full slide-by-slide sample set.
3. `src/**` for the folder-based source-spec shape.
4. `SPEC_INDEX.md` for navigation.
