# Create a distance-based Delivery Fee component

## Starting point

- There is no Delivery Fee component named "Distance DF".
- Saving a Delivery Fee component is expected to succeed.

## Component configuration

- Open Price Schemes.
- Choose Components.
- Choose Delivery Fee.
- Create a new component named "Distance DF".
- Select "Drive Distance (Kilometers)" as the Delivery Fee metric.

## Distance intervals

| From distance | To distance | Delivery Fee |
| ------------- | ----------- | ------------ |
| "0"           | "2"         | "1.50"       |
| "2"           | "5"         | "2.50"       |
| "5"           | Onward      | "3.50"       |

- Remove any empty Delivery Fee interval.

## Expected outcome

- Save the component.
- A saved confirmation appears.
- The Delivery Fee table contains "Distance DF".
- The Delivery Fee component "Distance DF" has three distance intervals.
