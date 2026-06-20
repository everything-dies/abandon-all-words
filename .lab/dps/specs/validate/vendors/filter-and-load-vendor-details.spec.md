# Filter vendors and inspect assignment details

- Given vendor "10040" has at least one Automatic Scheme Assignment.
- And vendor details can be loaded.
- When I open Validate.
- And I choose Vendors.
- And I add a filter for Vendor IDs.
- And I set the filter value to "10040".
- And I load vendors.
- Then the Vendors table contains vendor "10040".
- When I open details for vendor "10040".
- Then I see the vendor assignment details.
- And assignment types are ordered by assignment priority.
- And I can open an Assignment Name from the vendor details.
- And I can open a Scheme or Component from the vendor details.
