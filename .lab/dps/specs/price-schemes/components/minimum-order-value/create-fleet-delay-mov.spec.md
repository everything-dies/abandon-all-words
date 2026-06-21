# Create a Fleet Delay Minimum Order Value component

## Starting point

- There is no Minimum Order Value component named "Fleet Delay MOV".
- Saving a Minimum Order Value component is expected to succeed.

## Component configuration

- Open Price Schemes.
- Choose Components.
- Choose Minimum Order Value.
- Create a new component named "Fleet Delay MOV".

| Field or option          | Value                   |
| ------------------------ | ----------------------- |
| Minimum Order Value type | "Fleet Delay Dependent" |
| Flat Minimum Order Value | "10.00"                 |

## Fleet Delay thresholds

| Fleet Delay from | Fleet Delay to | Minimum Order Value |
| ---------------- | -------------- | ------------------- |
| "0"              | "10" minutes   | "10.00"             |
| "10"             | "20" minutes   | "12.00"             |

## Expected outcome

- Save the component.
- A saved confirmation appears.
- The Minimum Order Value table contains "Fleet Delay MOV".
- The Minimum Order Value component "Fleet Delay MOV" has two Fleet Delay thresholds.
