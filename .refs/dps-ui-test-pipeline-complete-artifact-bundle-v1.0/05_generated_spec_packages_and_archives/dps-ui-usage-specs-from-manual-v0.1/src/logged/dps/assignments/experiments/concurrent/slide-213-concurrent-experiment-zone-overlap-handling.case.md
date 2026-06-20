# Slide 213 - Concurrent Experiment - Zone Overlap Handling

Source: `DPS User Manual`, slide 213.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Concurrent Experiment - Zone Overlap Handling.

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Concurrent Experiment - Zone Overlap Handling.

Assignments: Concurrent Experiment - Details Zone overlap handling Zone Validation DPS ensures zones of active experiments do not overlap when testing same price component & parent vertical. Below, zones 1 and 2 are part of experiment A, while zones 4 and 5 belong to Experiment B. Since zone 3 overlaps with zones in both experiments it cannot be part of any of the two experiments: Note that DPS only check for overlapping zones when an experiment is being activated. If an overlap is detected an error message will appear. Zone 1 Zone 5 Zone 3 Zone 4 Zone 2 Zones Experiment are confined to a set of zones. The choice of the zone(s) is configured by the DPS user. The zones refer to customers: only customers that are within the configured set of zones, are targeted by the experiment. Below, the vendor McDaniel's will participate in experiment A (red boxes), as long as it is seen by a customer in zones 1 or 2. This way, a vendor can participate in multiple experiments depending on the zone of the customer. Zone 1 Zone 3 Zone 2 McDaniel's.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.experiments.concurrent.concurrent.experiment.zone.overlap.handling`.
- Source slide: `213`.
- Source folder: `logged/dps/assignments/experiments/concurrent`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Assignments: Concurrent Experiment  - Details Zone overlap handling Zone Validation DPS ensures zones of active experiments do not overlap when testing same price component & parent vertical. Below, zones 1 and 2 are part of experiment A, while zones 4 and 5 belong to Experiment B. Since zone 3 overlaps with zones in both experiments it cannot be part of any of the two experiments: Note that DPS only check for overlapping zones when an experiment is being activated. If an overlap is detected an error message will appear. Zone 1 Zone 5 Zone 3 Zone 4 Zone 2 Zones Experiment are confined to a set of zones. The choice of the zone(s) is configured by the DPS user. The zones refer to customers: only customers that are within the configured set of zones, are targeted by the experiment. Below, the vendor McDaniel's will participate in experiment A (red boxes), as long as it is seen by a customer in zones 1 or 2. This way, a vendor can participate in multiple experiments depending on the zone of the customer. Zone 1 Zone 3 Zone 2 McDaniel's
