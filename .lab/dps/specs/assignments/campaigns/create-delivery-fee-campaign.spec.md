# Create a Delivery Fee campaign with funding and weekday recurrence

## Starting point

- There is no Campaign named "Lunch Delivery Fee Campaign".
- Saving a Campaign is expected to succeed.
- A Delivery Fee component named "Campaign DF" exists.
- An Automatic Scheme Assignment named "ASA Weekly Lunch" exists.

## Campaign configuration

- Open Campaigns.
- Create a new campaign named "Lunch Delivery Fee Campaign".
- Activate the campaign.

| Configuration area | Setting                         | Value                    |
| ------------------ | ------------------------------- | ------------------------ |
| Date range         | Start Date                      | "2026-07-01"             |
| Date range         | End Date                        | "2026-07-05"             |
| Time Recurrence    | Repeat                          | Daily                    |
| Time Recurrence    | Start Time                      | "11:00"                  |
| Time Recurrence    | End Time                        | "14:00"                  |
| Vendor filter      | Zone Names                      | Includes "Zone A"        |
| Funding            | Co-funding share                | 40 percent vendor funded |
| Override           | Delivery Fee override component | "Campaign DF"            |

## Expected outcome

- Save the campaign.
- A saved confirmation appears.
- The Campaign list contains "Lunch Delivery Fee Campaign".

| Situation                             | Expected Delivery Fee behavior                                      |
| ------------------------------------- | ------------------------------------------------------------------- |
| During campaign window in Zone A      | "Lunch Delivery Fee Campaign" overrides the ASA Delivery Fee        |
| During campaign window outside Zone A | Vendors keep their Automatic Scheme Assignment Delivery Fee         |
| After the campaign has expired        | Targeted vendors use the Delivery Fee from "ASA Weekly Lunch" again |
