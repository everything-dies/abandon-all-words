# Root context

Every descendant file is a human-language source spec sample for the DPS UI automation compiler.

The author-facing files should read like small user stories, not generated Gherkin and not Playwright code.
The compiler may generate canonical Gherkin, Cucumber support files, Playwright execution plans, and metadata from these files.

Use visible UI language only: tabs, buttons, fields, table rows, dialogs, notifications, and menus.
Do not use CSS selectors, DOM classes, internal React component names, network calls, or fixed sleeps.
