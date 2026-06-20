# Stakeholder preview - DPS human-written spec samples

These examples show the intended authoring style: concrete UI stories, visible labels, no CSS selectors, and no generated Gherkin in the source.

---

# Slide 013 - Open DPS Dashboard from staging Ops Portal

Source slide: DPS User Manual, slide 13.
Runtime candidate: yes.

## What this story demonstrates

Open the DPS Dashboard from staging and choose a Global Entity.

## Human-written source spec sample

Open the DPS Dashboard from staging and choose a Global Entity.

Start from the DPS Dashboard with a logged-in user.
Open the DH Ops Portal.
Click "Dynamic Pricing Service Dashboard".
When DPS opens, select the Entity ID from the top-right dropdown.
For Woowa staging, open the Woowa staging entry.
Ignore country selection in staging and use the Global entity dropdown.

The expected tab, page, drawer, dialog, form, or editor is visible.

---

# Slide 014 - Select country and Global Entity

Source slide: DPS User Manual, slide 14.
Runtime candidate: yes.

## What this story demonstrates

Select the country and Global Entity that will own subsequent DPS configurations.

## Human-written source spec sample

Select the country and Global Entity that will own subsequent DPS configurations.

Start from the DPS Dashboard with a logged-in user.
Select the country of interest from the Country dropdown menu.
Select the Global Entity ID from the top-right dropdown menu.
Confirm that subsequent Price Scheme, Campaign, Automatic Assignment, Experiment, Subscription, and Optimization changes are associated with the selected Global Entity.

The DPS dashboard, selected portal page, or selected entity state is visible.

---

# Slide 022 - Add or update comment after saving configuration

Source slide: DPS User Manual, slide 22.
Runtime candidate: yes.

## What this story demonstrates

Add a free-text comment from the save prompt after saving a component or assignment.

## Human-written source spec sample

Add a free-text comment from the save prompt after saving a component or assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Save a component or assignment configuration.
Wait for the save comment prompt to appear.
Fill the comment field with a concise reason for the change.
Save the comment prompt.
Search for the comment text from DPS search.
When the save-comment prompt appears, write a short reason for the change.

The visible UI state matches the described user action.

---

# Slide 040 - Open create component flow

Source slide: DPS User Manual, slide 40.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new-component form for a selected component type.

## Human-written source spec sample

Open the create-new-component form for a selected component type.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Open Price Schemes.
Open Components.
Choose the component type of interest.
Create a new component.

The expected tab, page, drawer, dialog, form, or editor is visible.

---

# Slide 044 - Create flat Delivery Fee component

Source slide: DPS User Manual, slide 44.
Runtime candidate: yes.

## What this story demonstrates

Create a flat Delivery Fee component.

## Human-written source spec sample

Create a flat Delivery Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Delivery Fee".
Fill "Base Component Name" with a unique value like "Sample flat Delivery Fee".
Check the Flat Delivery Fee box.
Fill "Delivery Fee" with a valid amount like "2.50".
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

---

# Slide 049 - Create flat MOV component

Source slide: DPS User Manual, slide 49.
Runtime candidate: yes.

## What this story demonstrates

Create a flat Minimum Order Value component.

## Human-written source spec sample

Create a flat Minimum Order Value component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Minimum Order Value".
Fill "Base Component Name" with a unique value like "Sample flat MOV".
Fill "Minimum Order Value" with a valid amount like "10.00".
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

---

# Slide 058 - Create percentage Fleet Delay Fee - thresholds

Source slide: DPS User Manual, slide 58.
Runtime candidate: yes.

## What this story demonstrates

Configure distance/time and fleet-delay thresholds for a percentage Fleet Delay Fee.

## Human-written source spec sample

Configure distance/time and fleet-delay thresholds for a percentage Fleet Delay Fee.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Fleet Delay".
(optional) Import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful when creating similar component setup.
Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest.
Set Drive Distance range and Add More Intervals if needed.
Set Fleet Delay Thresholds and Add More Intervals if needed.
Set Delivery Fee Surcharge/Discount Percentage value for each Minute or Kilometer range(s).
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

---

# Slide 088 - Open component requirements matrix for scheme assignments

Source slide: DPS User Manual, slide 88.
Runtime candidate: yes.

## What this story demonstrates

Open the matrix that explains which components are required by each scheme assignment.

## Human-written source spec sample

Open the matrix that explains which components are required by each scheme assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
In DPS select settings on top left corner that is before the global entity id.
This provides a clear overview of the requirements of each component (columns) within all scheme assignments (rows). It's a helpful reference when creating or reviewing scheme assignments.

The expected tab, page, drawer, dialog, form, or editor is visible.

---

# Slide 091 - Open create Automatic Assignment flow

Source slide: DPS User Manual, slide 91.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Automatic Assignment form.

## Human-written source spec sample

Open the create-new Automatic Assignment form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
Automatic Assignments.
Create New Assignment.

The expected tab, page, drawer, dialog, form, or editor is visible.

---

# Slide 136 - Campaigns (1/7)

Source slide: DPS User Manual, slide 136.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Campaign.

## Human-written source spec sample

Configure and save a Campaign.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
When the configuration is ready, do not forget to toggle Activate Campaign ON.
Fill "Campaign Name" with a unique value like "Sample Campaigns".
(optional) Set a Priority to the Campaign.
Set Start Date and End Date for defining the duration of the campaign.
(optional) Add Parameter if the campaign is based on HVA, Customer Location and/or Time Recurrence.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

---

# Slide 140 - Campaigns (5/7)

Source slide: DPS User Manual, slide 140.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Campaign.

## Human-written source spec sample

Configure and save a Campaign.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
Add a filter to select vendors associated with the campaign.
Fill values according to the selected filter type.
Optionally adjust the co-funding cursor to define the benefit funding share.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

---

# Slide 160 - Standard Experiments (1/8)

Source slide: DPS User Manual, slide 160.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Standard Experiment.

## Human-written source spec sample

Configure and save a Standard Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Standard Experiments".
When the configuration is ready, do not forget to toggle Activate Experiment ON.
Fill "Experiment Name" with a unique value like "Sample Standard Experiments".
Fill "Experiment Hypothesis" with a short explanation of what this experiment should prove.
Choose "an Experiment Objective".

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

---

# Slide 171 - Open create Incentive Experiment flow

Source slide: DPS User Manual, slide 171.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Incentive Experiment form.

## Human-written source spec sample

Open the create-new Incentive Experiment form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
Open Experiments.
Choose Incentive Experiments.
Create a new experiment.

The expected tab, page, drawer, dialog, form, or editor is visible.

---

# Slide 219 - Filter Vendors in Validate tab

Source slide: DPS User Manual, slide 219.
Runtime candidate: yes.

## What this story demonstrates

Filter vendors and load their assignment, scheme, and component details.

## Human-written source spec sample

Filter vendors and load their assignment, scheme, and component details.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Vendors".
Choose "the Validate tab".
Choose "the Vendors tab".
Click Add Filter to filter vendor based on a selected condition. Multiple filters can be added.
Choose "a reference value according to the selected filter".
Remove a filter if needed.
Load Vendors once a filter(s) is (are) parameterized.

The Vendors table updates to show the requested vendor details, assignments, schemes, or components.

---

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

---

# Slide 224 - Inspect DPS Validator output

Source slide: DPS User Manual, slide 224.
Runtime candidate: yes.

## What this story demonstrates

Inspect fee details, assignment origins, IDs, and JSON after validator calculation.

## Human-written source spec sample

Inspect fee details, assignment origins, IDs, and JSON after validator calculation.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Validator".
Run the validator calculation.
Review Delivery Fee, Service Fee, and Minimum Order Value sections.
Review the assignments that contributed each fee.
Review any applied Payment Method Fee override.
Click each displayed ID to open its setup.
Open or download the attached JSON for detailed information.

Fee details, contributing assignments, IDs, and JSON are visible after calculation.
