# Create a Standard Experiment with two variants

## Starting point

- There is no Standard Experiment named "DF Elasticity AB Test".
- Saving a Standard Experiment is expected to succeed.
- A Delivery Fee component named "Control DF" exists.
- A Delivery Fee component named "Variant DF" exists.

## Experiment configuration

- Open Experiments.
- Choose Standard Experiments.
- Create a new experiment named "DF Elasticity AB Test".
- Set Experiment Hypothesis to "Lower Delivery Fee improves conversion".
- Select "Conversion" as the Experiment Objective.
- Select AB Test.
- Select Zone "Zone A".
- Set Number of Variations to "1".
- Set Total Participant Share to "20".
- Add a vendor filter for Vendor IDs including "10040".
- Add Target Group if needed.
- Activate the experiment.

## Variant matrix

- Add Component Type "Delivery Fee".

| Variant     | Delivery Fee component |
| ----------- | ---------------------- |
| Control     | "Control DF"           |
| Variation 1 | "Variant DF"           |

## Save result

- Save the experiment.
- A saved confirmation appears.
- The Standard Experiment list contains "DF Elasticity AB Test".
- "DF Elasticity AB Test" has one Control and one Variation.

## Stop result

- Stop the experiment.
- Turn Activate Experiment off.
- Save the experiment.
- "DF Elasticity AB Test" is inactive.
