# Create a percentage Fleet Delay Fee component

## Starting point

- There is no Fleet Delay Fee component named "Fleet Delay Percentage".
- Saving a Fleet Delay Fee component is expected to succeed.

## Component configuration

- Open Price Schemes.
- Choose Components.
- Choose Fleet Delay Fee.
- Create a new component named "Fleet Delay Percentage".

| Field or option             | Value                           |
| --------------------------- | ------------------------------- |
| Fleet Delay Fee type        | "Percentage"                    |
| Surcharge range             | "0" to "5"                      |
| Imported threshold template | "Existing Fleet Delay Template" |
| Fleet Delay Fee metric      | "Drive Time (Minutes)"          |
| Delivery Fee surcharge      | "15" percent                    |

## Interval matrix

| Interval type | From | To           |
| ------------- | ---- | ------------ |
| Drive Time    | "0"  | "15" minutes |
| Fleet Delay   | "0"  | "10" minutes |

## Expected outcome

- Save the component.
- A saved confirmation appears.
- The Fleet Delay Fee table contains "Fleet Delay Percentage".
