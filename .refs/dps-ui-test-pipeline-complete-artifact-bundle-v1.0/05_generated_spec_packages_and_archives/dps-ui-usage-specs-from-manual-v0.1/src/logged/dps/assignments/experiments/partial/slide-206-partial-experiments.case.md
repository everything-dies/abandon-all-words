# Slide 206 - Partial Experiments

Source: `DPS User Manual`, slide 206.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Partial Experiments.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Partial Experiments.

⚠Currently, there is no explicit way to exclude a component from a Partial Experiment. If you want to completely exclude a component, a '0' component should be created and selected. ⚠In this example, selecting a '0' component will still cause a service_fee value to be communicated by DPS as '0'. This applies to all components and based on how the customer communication is implemented at the platform, may cause customer to still see some undesired options. (E.g; If Priority Fee=0, customer may still see the Priority option with '0'.).
Leave the Component fields empty. Any undefined component will come from a lower layer.
In this example, Control's DF, MOV and Fleet Delay as well as Variation 1's Fleet Delay are left empty and thus will be filled by Components from Assignment(s) located lower in the Scheme Assignment Hierarchy.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.partial.partial.experiments`.
- Source slide: `206`.
- Source folder: `logged/dps/assignments/experiments/partial`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- ⚠Currently, there is no explicit way to exclude a component from a Partial Experiment. If you want to completely exclude a component, a '0' component should be created and selected. ⚠In this example, selecting a '0' component will still cause a service_fee value to be communicated by DPS as '0'. This applies to all components and based on how the customer communication is implemented at the platform, may cause customer to still see some undesired options. (E.g; If Priority Fee=0, customer may still see the Priority option with '0'.)
- Leave the Component fields empty. Any undefined component will come from a lower layer.
- In this example, Control's DF, MOV and Fleet Delay as well as Variation 1's Fleet Delay are left empty and thus will be filled by Components from Assignment(s) located lower in the Scheme Assignment Hierarchy.
