# Standard Experiment, two variants

> Variant of [`../spec.md`](../spec.md) — **terse procedural** style (telegraphic, bare imperatives). Same
> actions (verb lemmas + targets + values); only the writing style and structure differ. Should lower to
> the same API.

## Preconditions

- No Standard Experiment named "DF Elasticity AB Test"
- Saving a Standard Experiment expected to succeed
- Delivery Fee component "Control DF" exists
- Delivery Fee component "Variant DF" exists
- All feature flags disabled but FEATURE_CUSTOMER_CONDITION, FEATURE_EXPERIMENT_PARENT_VERTICAL, FEATURE_MAB_AUTOMATION_REFACTOR

## Do

1. Open Experiments
2. Choose Standard Experiments (if not active tab)
3. Click "Create New Experiment"
4. Fill: Activate Experiment=true; Experiment Name=This_is_my_test_experiment; Comment=This is the comment of my test experiment; Experiment Hypothesis=This is the hypothesis of my test experiment; Zones=<Select All>; Experiment Type=Standard Multi Armed Bandit (MAB) Experiment
5. Import target groups
6. Select "QA-2277-BWC - 8154" on "Select Automatic Assignment Name or ID"
7. Click "Import"
8. Wait "Successfully imported Automatic Assignment(s)"
9. Edit imported target group
10. Scroll "Variation Components"
11. Click "Add Component Type"; click "Minimum Order Value"
12. Control: select "12545 — ET -1% - 12486 - df123pb" on "Delivery fee"; select "First pricing reason" on "Price reason"
13. Variation 1: select "12543 — ET +5% - 11851 - test e2e" on "Delivery fee"; select "Second pricing reason" on "Price reason"
14. Click "Save Experiment"
15. Wait "Successfully created Experiment"

## Expect

- Standard Experiments list contains row "This_is_my_test_experiment"
