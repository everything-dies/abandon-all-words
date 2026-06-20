# Compiler contract for these extracted specs

The Vite plugin should treat this pack as source input with these expectations.

## Context inheritance

Human-language `_context.spec.md` files apply to all nested folders.
A child folder or case must use explicit override language to change inherited assumptions.
Examples of explicit override language:

- `For this case only, use production.`
- `For this folder only, use a read-only DPS user.`
- `Override the inherited Global Entity with FP_HK.`
- `Instead of the logged-in DPS dashboard context, use the external access request surface.`

## Source case interpretation

Each `*.case.md` file should be parsed into a typed intent plan.
The compiler should detect:

- UI actions: open, choose, fill, check, toggle, add, remove, save, cancel, load, upload, download, search.
- UI targets: tab, field, table, row, filter, modal, menu, selector, component, assignment, campaign, experiment, validator.
- assertions: should appear, should contain, should display, should reject, should open.
- source traceability: source slide number and manual title.

## Generated compatibility output

Generated `.feature` files can use Cucumber tags and canonical Gherkin steps.
Those files are examples of compiler output and should not become the preferred hand-authored API.
