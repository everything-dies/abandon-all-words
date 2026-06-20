# Slide 076 - Bad Weather Surcharge

Source: `DPS User Manual`, slide 76.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Bad Weather Surcharge.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use a unique component name so the row can be found without colliding with existing data.

## Case

Configure Bad Weather Surcharge.

Fill "Base Component Name" with a unique component name for this case.
Set Surcharge values according to the weather condition and severity.
Save the component configuration.

The success or saved confirmation should appear.
The relevant component table should contain the created or updated item.

## Compiler hints

- Suggested macro: `components.bad-weather-surcharge.bad.weather.surcharge`.
- Source slide: `76`.
- Source folder: `logged/dps/components/bad-weather-surcharge`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Set a meaningful Base Component Name
- Set Surcharge values according to the weather condition and severity
- Click Save or Cancel to finalise and record or to drop the component configuration
