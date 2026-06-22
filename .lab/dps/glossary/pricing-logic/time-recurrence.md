# Time Recurrence

A condition that makes a pricing setup apply during selected days or times.

Aliases: Time Recurrence, time condition, recurring time condition, daily recurrence, weekly
recurrence

## Meaning

Time Recurrence lets DPS apply a rule only during certain time windows. It can be daily or weekly.
Weekly recurrence can apply all day or only during selected start and end times.

Time conditions can appear in assignments, subscriptions, campaigns, and experiments.

## Relationships

- Related to [Campaign](../assignments/campaign.md): often has start and end dates plus recurring
  time windows.
- Related to [Assignment](../core/assignment.md): can use time as a condition.
- Related to [Customer Location](../validation/customer-location.md): can be combined with time
  conditions.

## Spec-writing notes

- Include the day, start time, end time, and whether the condition is all-day.
- If the scenario is near a boundary, say whether the boundary is included.
