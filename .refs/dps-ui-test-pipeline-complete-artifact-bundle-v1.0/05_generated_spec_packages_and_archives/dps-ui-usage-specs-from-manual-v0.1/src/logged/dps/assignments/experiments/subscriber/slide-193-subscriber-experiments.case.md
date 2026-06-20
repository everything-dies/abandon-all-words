# Slide 193 - Subscriber Experiments (9/10)

Source: `DPS User Manual`, slide 193.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Subscriber Experiments (9/10).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Subscriber Experiments (9/10).

Add Target Group if needed.
Save Experiment to finalise it; Save Experiment as Draft for later editing;.

The success or saved confirmation should appear.
The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.subscriber.subscriber.experiments`.
- Source slide: `193`.
- Source folder: `logged/dps/assignments/experiments/subscriber`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Add Target Group if needed
- Click Save Experiment to finalise it; Save Experiment as Draft for later editing; or Cancel to any editing. ⚠To stop an experiment toggle Activate Experiments OFF then Save Experiment
