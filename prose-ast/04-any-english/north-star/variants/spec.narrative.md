# Creating a Standard Experiment with two variants

> Variant of [`../spec.md`](../spec.md) — **narrative prose** style. Same actions (verb lemmas + targets +
> values); only the writing style and structure differ. Should lower to the same API.

## Starting point

We begin from a clean state: there is no Standard Experiment named "DF Elasticity AB Test", and saving a
Standard Experiment is expected to succeed. A Delivery Fee component named "Control DF" already exists, as
does one named "Variant DF". All the feature flags but FEATURE_CUSTOMER_CONDITION,
FEATURE_EXPERIMENT_PARENT_VERTICAL and FEATURE_MAB_AUTOMATION_REFACTOR are disabled.

## Walkthrough

First, I open Experiments. If Standard Experiments is not the active tab, I choose it. Then I click the
"Create New Experiment" button and fill the initial fields (below). After that I import the target groups
and edit the imported target group (both detailed below). Finally I click the "Save Experiment" button and
wait for the "Successfully created Experiment" notification. By the end, the Standard Experiments list
contains a row for "This_is_my_test_experiment".

## Initial fields

| Name | Value |
| --- | --- |
| Activate Experiment | true |
| Experiment Name | This_is_my_test_experiment |
| Comment | This is the comment of my test experiment |
| Experiment Hypothesis | This is the hypothesis of my test experiment |
| Zones | <Select All> |
| Experiment Type | Standard Multi Armed Bandit (MAB) Experiment |

## Import target groups

To import the target groups, I select "QA-2277-BWC - 8154" on the "Select Automatic Assignment Name or ID"
field, then I click the "Import" button and wait for the "Successfully imported Automatic Assignment(s)"
notification.

## Imported target group

To edit the imported target group, I scroll to the "Variation Components" widget and click the "Add
Component Type" menu, where I click "Minimum Order Value". On the "Control" row I select
"12545 — ET -1% - 12486 - df123pb" on the "Delivery fee" field and select "First pricing reason" on the
"Price reason" field. On the "Variation 1" row I select "12543 — ET +5% - 11851 - test e2e" on the
"Delivery fee" field and select "Second pricing reason" on the "Price reason" field.
