# Slide 223 - Fill DPS Validator inputs

Source slide: DPS User Manual, slide 223.
Runtime candidate: yes.

## What this story demonstrates

Fill customer, subscription, and order details in DPS Validator.

## Human-written source spec sample

Fill customer, subscription, and order details in DPS Validator.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Validator".
Fill customer longitude and latitude.
Optionally fill timestamp.
Optionally fill User ID.
Optionally fill Customer ID.
Set whether the customer is a subscriber.
Enter or select a vendor.
Fill Basket Value.
Optionally select Delivery Type.
Optionally fill Schedule Delivery Time.
Optionally select Conditions.

The Validator form or result area is visible and accepts the requested inputs.

## Compiler interpretation notes

- Candidate intent: `validate.validator.fill`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
