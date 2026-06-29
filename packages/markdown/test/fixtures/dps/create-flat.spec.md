# Create a flat Delivery Fee component

## Starting point

- There is no Delivery Fee component named "Sample Flat DF".
- Saving a Delivery Fee component is expected to succeed.

## Business intent

- Create a flat Delivery Fee component named "Sample Flat DF" with Delivery Fee "2.50".
- Confirm that the Delivery Fee component was saved.
- Confirm that the Delivery Fee component list contains "Sample Flat DF".

## Visible workflow

- Open Price Schemes.
- Choose Components.
- Choose Delivery Fee.
- Create a new component.

| Field or option     | Value            |
| ------------------- | ---------------- |
| Base Component Name | "Sample Flat DF" |
| Flat Delivery Fee   | Checked          |
| Delivery Fee        | "2.50"           |

- Save the component.
- After the save-comment prompt appears, write "Testing flat Delivery Fee creation".
- Save the comment prompt.

## Expected outcome

- A saved confirmation appears.
- The Delivery Fee table contains "Sample Flat DF".
- If the experiment leaves Delivery Fee empty, then the next applicable Automatic Scheme Assignment
  can provide that Delivery Fee.
