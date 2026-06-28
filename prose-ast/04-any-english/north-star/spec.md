# Create a Standard Experiment with two variants

## Starting point

- There is no Standard Experiment named "DF Elasticity AB Test"
- Saving a Standard Experiment is expected to succeed
- A Delivery Fee component named "Control DF" exists
- A Delivery Fee component named "Variant DF" exists
- All the feature flags but `FEATURE_CUSTOMER_CONDITION`, `FEATURE_EXPERIMENT_PARENT_VERTICAL` and `FEATURE_MAB_AUTOMATION_REFACTOR` are disabled

## Steps

- Open Experiments
- Choose Standard Experiments in case it is not the active tab
- Click on "Create New Experiment" button
- Fill the [initial fields](#initial-fields)
- [Import target groups](#import-target-groups)
- Edit the [imported target group](#imported-target-group)
- Click on "Save Experiment" button
- Wait for "Successfully created Experiment" notification
- The Standard Experiments list contains a row for "This_is_my_test_experiment".

## Initial fields

| Name | Value |
| ------------- | ------------- |
| Activate Experiment | true |
| Experiment Name | This_is_my_test_experiment |
| Comment | This is the comment of my test experiment |
| Experiment Hypothesis | This is the hypothesis of my test experiment |
| Zones | <Select All> |
| Experiment Type | Standard Multi Armed Bandit (MAB) Experiment |

## Import target groups

- Select "QA-2277-BWC - 8154" on "Select Automatic Assignment Name or ID" field
- Click on "Import" button
- Wait for "Successfully imported Automatic Assignment(s)" notification

## Imported target group

- Scroll to "Variation Components" widget
- Click on "Add Component Type" menu
    - Click on "Minimum Order Value" option
- On the "Control" row:
    - Select "12545 — ET -1% - 12486 - df123pb" on "Delivery feed" field
    - Select "First pricing reason" on "Delivery feed" field
- On the "Variation 1" row:
    - Select "12543 — ET +5% - 11851 - test e2e" on "Delivery feed" field
    - Select "Second pricing reason" on "Delivery feed" field
