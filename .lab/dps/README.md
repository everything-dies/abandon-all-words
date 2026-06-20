# DPS Lab

This folder contains DPS-specific working material for Abandon All Words.

The first DPS workspace is a human-maintained glossary plus an exploratory spec corpus. It is meant
to capture product language in plain Markdown before any technical bindings, generated indexes,
selectors, fixtures, endpoints, or test implementation details are introduced.

The glossary is intentionally simple:

- One concept per Markdown file.
- The file path and heading identify the concept.
- Aliases help readers and agents recognize alternative names.
- Relationships use small business-language labels such as `Kind of`, `Targets`, `Adjusts`,
  `Overrides`, and `Has priority over` to explain how concepts affect each other.
- Notes focus on how a non-technical person would describe expected behavior in a human spec.

The spec corpus is intentionally provisional:

- [`specs`](specs): manual-derived user journeys and synthetic stress cases for the DPS app.
- [`specs/CAPABILITY_NOTES.md`](specs/CAPABILITY_NOTES.md): parser, dialect, and adapter
  capabilities exposed by the first translation pass.
