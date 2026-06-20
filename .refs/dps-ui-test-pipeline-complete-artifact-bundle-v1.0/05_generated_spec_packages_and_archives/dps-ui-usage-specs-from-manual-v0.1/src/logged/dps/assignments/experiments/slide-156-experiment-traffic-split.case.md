# Slide 156 - Experiment: Traffic Split

Source: `DPS User Manual`, slide 156.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Experiment: Traffic Split.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Experiment: Traffic Split.

DPS offers two types of traffic split: equal and unequal. Equal traffic split constitute the norm in A/B testing, evenly distributing population across variants (e.g., 50/50 or 33/33). Unequal traffic split allows one to set up a test with uneven distribution between variants (e.g. 90/10). Unequal traffic split is particularly interesting when testing for high-risk strategy or new features. By exposing a small fraction of the traffic to the new variant, the remaining Control group protect orders and profit. However, while unequal traffic split experiments reduces risk, they also reduce statistical power, which implies that such experiments may need to run longer to a standard equal split experiment to reach the same level of statistical significance. Please read more here on use cases and recommendations. Toggle unequal traffic split ON or OFF.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.experiment.traffic.split`.
- Source slide: `156`.
- Source folder: `logged/dps/assignments/experiments`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- DPS offers two types of traffic split: equal and unequal. Equal traffic split constitute the norm in A/B testing, evenly distributing population across variants (e.g., 50/50 or 33/33). Unequal traffic split allows one to set up a test with uneven distribution between variants (e.g. 90/10). Unequal traffic split is particularly interesting when testing for high-risk strategy or new features. By exposing a small fraction of the traffic to the new variant, the remaining Control group protect orders and profit. However, while unequal traffic split experiments reduces risk, they also reduce statistical power, which implies that such experiments may need to run longer to a standard equal split experiment to reach the same level of statistical significance. Please read more here on use cases and recommendations. Toggle unequal traffic split ON or OFF
