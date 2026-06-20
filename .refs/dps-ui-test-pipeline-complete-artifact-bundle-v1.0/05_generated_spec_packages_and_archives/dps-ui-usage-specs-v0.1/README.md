# DPS UI usage specs generated from the User Manual

This zip contains draft author-facing source specs extracted from the DPS User Manual.

The files intentionally follow the latest strategy direction from the living design docs:

- Source specs are controlled human-language files.
- Folder-level context is expressed as human-language fragments, not YAML or TypeScript config.
- Gherkin/Cucumber tags are generated compatibility output, not the main authoring surface.
- The specs describe concrete user-visible UI interaction: open tabs, fill fields, choose values, save records, load rows, inspect tables, and review validation output.
- The specs avoid implementation details such as CSS selectors, DOM structure, React component names, network calls, and fixed sleeps.

## What was included

Only slides that describe actionable UI behavior, app navigation, form configuration, validation, or prerequisite access UI were converted into source specs.
Concept-only slides, glossary pages, business explanations without UI interaction, and pure theory diagrams were intentionally excluded.

Generated on: 2026-05-27 09:57 UTC

## Directory layout

```text
src/
  _context.spec.md
  public/
    access-requests/
  logged/
    dps/
      access/
      components/
      assignments/
      validate/
generated-preview/
  ...generated .feature previews...
manifest.csv
manifest.json
source-page-map.md
```

## How to use this pack

The `src/**/*.case.md` files are the intended human-friendly authoring examples.
The `generated-preview/**/*.feature` files are illustrative compiler output, not files a non-technical author should maintain directly.

Before running any generated tests, a domain owner should review the example values, required fixtures, persona assumptions, and final assertions.
