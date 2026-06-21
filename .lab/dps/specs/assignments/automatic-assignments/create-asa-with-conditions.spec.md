# Create an Automatic Scheme Assignment with vendor filters and time conditions

## Starting point

- There is no Automatic Scheme Assignment named "ASA Weekly Lunch".
- Saving an Automatic Scheme Assignment is expected to succeed.
- A Delivery Fee component named "Distance DF" exists.
- A Minimum Order Value component named "Fleet Delay MOV" exists.

## Assignment configuration

- Open Automatic Assignments.
- Create a new assignment named "ASA Weekly Lunch".
- Optionally set Priority to "10".

| Configuration area | Setting             | Value                  |
| ------------------ | ------------------- | ---------------------- |
| Vendor filter      | Zone Names          | Includes "Zone A"      |
| Vendor filter      | Vertical Type       | Includes "restaurants" |
| Component          | Delivery Fee        | "Distance DF"          |
| Component          | Minimum Order Value | "Fleet Delay MOV"      |

## Conditions

- Add a condition to the assignment.

| Parameter         | Setting    | Value                                            |
| ----------------- | ---------- | ------------------------------------------------ |
| Customer Location | Location   | "Zone A"                                         |
| Time Recurrence   | Repeat     | Weekly                                           |
| Time Recurrence   | All Day    | Off                                              |
| Time Recurrence   | Start Time | "11:00"                                          |
| Time Recurrence   | End Time   | "14:00"                                          |
| Time Recurrence   | Repeat on  | Monday, Tuesday, Wednesday, Thursday, and Friday |

## Expected outcome

- Save the assignment.
- A saved confirmation appears.
- The Automatic Scheme Assignment list contains "ASA Weekly Lunch".
- "ASA Weekly Lunch" targets vendors in "Zone A" during weekday lunch time.
