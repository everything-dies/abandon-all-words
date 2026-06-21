# Filter vendors and inspect assignment details

## Starting point

- Vendor "10040" has at least one Automatic Scheme Assignment.
- Vendor details can be loaded.

## Vendor search

- Open Validate.
- Choose Vendors.

| Filter     | Value   |
| ---------- | ------- |
| Vendor IDs | "10040" |

- Load vendors.

## Expected vendor result

- The Vendors table contains vendor "10040".
- Open details for vendor "10040".

| Detail area      | Expected behavior                                    |
| ---------------- | ---------------------------------------------------- |
| Assignments      | Vendor assignment details are shown                  |
| Priority         | Assignment types are ordered by assignment priority  |
| Assignment links | An Assignment Name can be opened from the details    |
| Component links  | A Scheme or Component can be opened from the details |
