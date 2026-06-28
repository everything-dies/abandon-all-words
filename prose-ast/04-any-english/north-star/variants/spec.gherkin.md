# Feature: Create a Standard Experiment with two variants

> Variant of [`../spec.md`](../spec.md) — **Gherkin / BDD** style. Same actions (verb lemmas + targets +
> values); only the writing style and structure differ. Should lower to the same API.

## Scenario: Create a Standard Experiment with two variants

**Given** there is no Standard Experiment named "DF Elasticity AB Test"
**And** saving a Standard Experiment is expected to succeed
**And** a Delivery Fee component named "Control DF" exists
**And** a Delivery Fee component named "Variant DF" exists
**And** all the feature flags but FEATURE_CUSTOMER_CONDITION, FEATURE_EXPERIMENT_PARENT_VERTICAL and FEATURE_MAB_AUTOMATION_REFACTOR are disabled

**When** I open Experiments
**And** I choose Standard Experiments in case it is not the active tab
**And** I click the "Create New Experiment" button
**And** I fill the initial fields

| Name | Value |
| --- | --- |
| Activate Experiment | true |
| Experiment Name | This_is_my_test_experiment |
| Comment | This is the comment of my test experiment |
| Experiment Hypothesis | This is the hypothesis of my test experiment |
| Zones | <Select All> |
| Experiment Type | Standard Multi Armed Bandit (MAB) Experiment |

**And** I import the target groups
**And** I select "QA-2277-BWC - 8154" on the "Select Automatic Assignment Name or ID" field
**And** I click the "Import" button
**And** I wait for the "Successfully imported Automatic Assignment(s)" notification
**And** I edit the imported target group
**And** I scroll to the "Variation Components" widget
**And** I click the "Add Component Type" menu
**And** I click "Minimum Order Value"
**And** on the "Control" row I select "12545 — ET -1% - 12486 - df123pb" on the "Delivery fee" field
**And** on the "Control" row I select "First pricing reason" on the "Price reason" field
**And** on the "Variation 1" row I select "12543 — ET +5% - 11851 - test e2e" on the "Delivery fee" field
**And** on the "Variation 1" row I select "Second pricing reason" on the "Price reason" field
**And** I click the "Save Experiment" button
**And** I wait for the "Successfully created Experiment" notification

**Then** the Standard Experiments list contains a row for "This_is_my_test_experiment"
