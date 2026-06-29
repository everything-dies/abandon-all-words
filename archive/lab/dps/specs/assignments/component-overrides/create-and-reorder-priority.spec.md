# Create a Delivery Fee override and move it above another override

## Starting point

- An Automatic Scheme Assignment named "ASA Weekly Lunch" exists.
- A Delivery Fee component named "Override Flat DF" exists.
- There is no Delivery Fee Override named "Zone A Override".
- Saving a Delivery Fee Override is expected to succeed.

## Override configuration

- Open Automatic Assignments.
- Choose Component Overrides.
- Choose Delivery Fee.
- Create a new override named "Zone A Override".

| Configuration area | Setting                | Value              |
| ------------------ | ---------------------- | ------------------ |
| Vendor filter      | Zone Names             | Includes "Zone A"  |
| Component          | Delivery Fee component | "Override Flat DF" |

## Save result

- Save the override.
- A saved confirmation appears.
- The Delivery Fee Override list contains "Zone A Override".

## Priority order

- Edit Delivery Fee Override priority.
- Move "Zone A Override" above "Country Default Override".
- Save the priority order.

| Higher priority override | Lower priority override    | Expected order                                              |
| ------------------------ | -------------------------- | ----------------------------------------------------------- |
| "Zone A Override"        | "Country Default Override" | "Zone A Override" appears before "Country Default Override" |
