# Retry a Delivery Fee save after temporary unavailability

## Starting point

- There is no Delivery Fee component named "Retry Flat DF".
- The first attempt to save a Delivery Fee component fails because DPS is temporarily unavailable.
- Every later attempt to save that Delivery Fee component succeeds.

## Component configuration

- Open Price Schemes.
- Choose Components.
- Choose Delivery Fee.
- Create a new component.

| Field or option     | Value           |
| ------------------- | --------------- |
| Base Component Name | "Retry Flat DF" |
| Flat Delivery Fee   | Checked         |
| Delivery Fee        | "2.50"          |

## Save attempts

| Attempt | Action              | Expected result                        |
| ------- | ------------------- | -------------------------------------- |
| First   | Save the component  | A temporary error notification appears |
| Retry   | Retry the same save | The save-comment prompt appears        |

- Retry only after the temporary error notification is visible.
- After the save-comment prompt appears, write "Retry after temporary DPS unavailability".
- Save the comment prompt.

## Expected outcome

- A saved confirmation appears.
- The Delivery Fee table contains "Retry Flat DF".
