# DPS UI usage specs generated from the user manual

This package contains human-language seed specs generated from the uploaded `DPS User Manual` PDF.

The selection rule was: include slides that describe an operational UI workflow, UI action, data entry pattern, validation workflow, priority editing workflow, upload workflow, or output-inspection workflow. Title slides, conceptual-only slides, glossary slides, and pure support/reference slides were excluded.

Generated corpus summary:

- Selected source slides: 121.
- Authoring format: `.case.md` files and `_context.spec.md` fragments.
- Intended compiler: the Vite plugin / build-time compiler described in the primary strategy document.
- Compatibility target: generated Gherkin/Cucumber/Playwright artifacts, not hand-maintained Gherkin.

## Important review note

These are seed specs. They intentionally preserve manual wording and convert it into concrete UI micro-stories where possible. Before running them, bind their phrases to the UI catalog, selector catalog, fixture catalog, macro catalog, and capability matrix.

## Structure

```text
src/
  _context.spec.md
  external/
    access-request/
  logged/
    _context.spec.md
    dps/
      _context.spec.md
      access/
      comments/
      cofunding/
      components/
      assignments/
      validate/
```

## Source philosophy

The files use human-language fragments and cases. They do not use YAML or TypeScript config as the author-facing inheritance model. Folder-level context comes from `_context.spec.md` fragments and is accumulated by the Vite plugin as it traverses nested folders.
