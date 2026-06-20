# Create a Delivery Fee campaign with funding and weekday recurrence

- Given there are no Campaigns named "Lunch Delivery Fee Campaign".
- And saving a Campaign succeeds.
- And a Delivery Fee component named "Campaign DF" exists.
- And an Automatic Scheme Assignment named "ASA Weekly Lunch" exists.
- When I open Campaigns.
- And I create a new campaign.
- And I fill "Campaign Name" with "Lunch Delivery Fee Campaign".
- And I set Start Date to "2026-07-01".
- And I set End Date to "2026-07-05".
- And I activate the campaign.
- And I add the Time Recurrence parameter.
- And I select Repeat Daily.
- And I set Start Time to "11:00".
- And I set End Time to "14:00".
- And I add a vendor filter for Zone Names including "Zone A".
- And I set the co-funding share to "40" percent vendor funded.
- And I set the Delivery Fee override component to "Campaign DF".
- And I save the campaign.
- Then a saved confirmation appears.
- And the Campaign list contains "Lunch Delivery Fee Campaign".
- And "Lunch Delivery Fee Campaign" overrides the ASA Delivery Fee during the campaign time window.
- And vendors outside "Zone A" keep their Automatic Scheme Assignment Delivery Fee.
- When the campaign has expired.
- Then vendors targeted by "Lunch Delivery Fee Campaign" use the Delivery Fee from "ASA Weekly
  Lunch" again.
