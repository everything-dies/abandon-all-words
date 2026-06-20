# Vendor Validation

The Validate view that shows a vendor's configuration details.

Aliases: Vendors tab, Vendor Validation, vendor details, vendor configuration

## Meaning

Vendor Validation lets users filter vendors and inspect assignment, scheme, and component details.
Assignment types are organized according to the assignment priority hierarchy.

Users can click assignment names or component details to inspect how a vendor is configured.

## Relationships

- Related to [Vendor](../core/vendor.md): the object being inspected.
- Related to [Assignment Hierarchy](../core/assignment-hierarchy.md): determines the order in which
  assignment types are shown.
- Related to [Component](../core/component.md): pricing pieces visible in the vendor setup.

## Spec-writing notes

- Include the vendor filter used to find the vendor.
- If order matters, say which assignment should appear above another.
