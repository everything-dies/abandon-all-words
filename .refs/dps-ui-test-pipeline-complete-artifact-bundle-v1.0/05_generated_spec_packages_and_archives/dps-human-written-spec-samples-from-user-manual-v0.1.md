# DPS human-written spec samples from User Manual

Version: v0.1

Primary strategy baseline: `ui-test-pipeline-living-strategy-v0.9`.

Purpose: give stakeholders a concrete impression of how the author-facing specs could look before the Vite plugin compiles them into generated Gherkin, Cucumber-JS glue, and Playwright execution plans.

This document is intentionally **not** a generated test tree. It is a consolidated sample catalogue. Each sample is written as if a non-technical or semi-technical DPS stakeholder were authoring the source spec directly.

## Current authoring assumptions

- Source files are controlled human language, not raw Gherkin, YAML, TypeScript, or Playwright.
- Folder context is also human language and is inherited by nested cases unless a child fragment explicitly overrides it.
- Specs describe visible UI behavior: opening tabs, filling fields, clicking buttons, selecting rows, seeing validation, seeing notifications, and checking table results.
- Specs avoid implementation details: raw CSS selectors, class names, network calls, internal component state, and arbitrary waits.
- The compiler resolves labels, synonyms, macros, fixtures, and selectors later.

## Example inherited context fragments

### `src/logged/_context.spec.md`

```text
All cases under this folder start as a logged-in user.
Use an authenticated DPS session unless a child folder explicitly says the user is public.
Use staging by default unless a child folder explicitly says production is allowed.
```

### `src/logged/dps/_context.spec.md`

```text
All cases under this folder use the Dynamic Pricing Service Dashboard.
Select an active Global Entity before changing price schemes, assignments, campaigns, experiments, subscriptions, optimizations, or validation inputs.
Do not use raw selectors in case files. Use visible labels and user-facing names.
```

## Quick representative examples

### Slide 44 - Create flat Delivery Fee component

Suggested source path: `src/logged/dps/price-schemes/components/delivery-fee/create-flat-delivery-fee-component.case.md`

```text
Create flat Delivery Fee component.

Fill "Base Component Name" with a meaningful unique value.
Check the Flat Delivery Fee box.
Set the Delivery Fee.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

### Slide 92 - Configure Automatic Assignment basics

Suggested source path: `src/logged/dps/assignments/automatic-assignment/configure-automatic-assignment-basics.case.md`

```text
Configure Automatic Assignment basics.

Set a meaningful Assignment Name.
Optionally, set a Priority to the ASA.
Optionally, select a Target Metric and set a Target value or metric to the ASA.
Add Filter to select the vendor(s) to be associated with the ASA.
Select components to be associated with the filtered vendor(s).
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Slide 136 - Configure Campaign basics

Suggested source path: `src/logged/dps/assignments/campaigns/configuration/campaigns-1-7.case.md`

```text
Configure Campaign basics.

Turn on "Activate Campaign" when the campaign should be active.
Fill "Campaign Name" with a meaningful unique value.
Optionally, set a Priority to the Campaign.
Set Start Date and End Date for defining the duration of the campaign.
Optionally, add Parameter if the campaign is based on HVA, Customer Location and/or Time Recurrence.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Slide 142 - Configure Campaign customer attributes condition

Suggested source path: `src/logged/dps/assignments/campaigns/configuration/configure-campaign-customer-attributes-condition.case.md`

```text
Configure Campaign customer attributes condition.

Under Conditions, add the Customer Attributes parameter.
Select one or more attributes.
Select Range or Exact.
Fill From and To values, or fill the exact value.
Select values to target.
Check Include Null Values if users with no attribute value should be included.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Slide 160 - Configure Standard Experiment basics

Suggested source path: `src/logged/dps/assignments/experiments/standard/configuration/standard-experiments-1-8.case.md`

```text
Configure Standard Experiment basics.

Turn on "Activate Experiment" when the experiment should be active.
Fill "Experiment Name" with a meaningful unique value.
Define an Experiment Hypothesis.
Select an Experiment Objective.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Slide 219 - Filter Vendors in Validate tab

Suggested source path: `src/logged/dps/validate/vendors/filter-vendors-in-validate-tab.case.md`

```text
Filter Vendors in Validate tab.

Select the Validate tab.
Select the Vendors tab.
Click Add Filter to filter vendor based on a selected condition. Multiple filters can be added.
Select a reference value according to the selected filter.
Remove a filter if needed.
Load Vendors once a filter(s) is (are) parameterized.
The Vendors table shows the filtered vendor row and the expected details panel or menu.
```

### Slide 223 - Fill DPS Validator inputs

Suggested source path: `src/logged/dps/validate/validator/fill-dps-validator-inputs.case.md`

```text
Fill DPS Validator inputs.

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
The Validator form accepts the visible customer, subscription, and order inputs.
```

## Slide-by-slide samples

### Access and active entity selection

#### Slide 12 - Open DPS Dashboard from production Ops Portal

- Source slide: `12`
- Suggested source path: `src/logged/dps/access/production/open-dps-dashboard-from-production-ops-portal.case.md`
- Automation status: `runtime candidate`

```text
Open DPS Dashboard from production Ops Portal.

Open the DPS Dashboard from a selected production Ops Portal.

Open the Ops Portal for the brand of interest.
Find the Dynamic Pricing Service Dashboard app card.
Open the Dynamic Pricing Service Dashboard.
If access is blocked while connected to VPN, retry without VPN or capture the access-blocked state.
The DPS dashboard or the selected Global Entity state is visible.
```

#### Slide 13 - Open DPS Dashboard from staging Ops Portal

- Source slide: `13`
- Suggested source path: `src/logged/dps/access/staging/open-dps-dashboard-from-staging-ops-portal.case.md`
- Automation status: `runtime candidate`

```text
Open DPS Dashboard from staging Ops Portal.

Open the DPS Dashboard from staging and choose a Global Entity.

Open the DH Ops Portal.
Click "Dynamic Pricing Service Dashboard".
When DPS opens, select the Entity ID from the top-right dropdown.
For Woowa staging, open the Woowa staging entry.
Ignore country selection in staging and use the Global entity dropdown.
The DPS dashboard or the selected Global Entity state is visible.
```

#### Slide 14 - Select country and Global Entity

- Source slide: `14`
- Suggested source path: `src/logged/dps/access/entity-selection/select-country-and-global-entity.case.md`
- Automation status: `runtime candidate`

```text
Select country and Global Entity.

Select the country and Global Entity that will own subsequent DPS configurations.

Select the country of interest from the Country dropdown menu.
Select the Global Entity ID from the top-right dropdown menu.
Confirm that subsequent Price Scheme, Campaign, Automatic Assignment, Experiment, Subscription, and Optimization changes are associated with the selected Global Entity.
The DPS dashboard or the selected Global Entity state is visible.
```

### Comments and searchability

#### Slide 21 - View DPS comments on listing and configuration pages

- Source slide: `21`
- Suggested source path: `src/logged/dps/comments/view-dps-comments-on-listing-and-configuration-pages.case.md`
- Automation status: `runtime candidate`

```text
View DPS comments on listing and configuration pages.

Verify that comments added to components or assignments are visible in the listing tooltip and configuration page.

Open a component or assignment that already has a comment.
Hover or focus the comment indicator on the listing page.
Open the component or assignment configuration page.
Review the comment field on the configuration page.
The comment prompt, tooltip, search result, or configuration comment field is visible.
```

#### Slide 22 - Add or update comment after saving configuration

- Source slide: `22`
- Suggested source path: `src/logged/dps/comments/add-or-update-comment-after-saving-configuration.case.md`
- Automation status: `runtime candidate`

```text
Add or update comment after saving configuration.

Add a free-text comment from the save prompt after saving a component or assignment.

Save a component or assignment configuration.
Wait for the save comment prompt to appear.
Fill the comment field with a concise reason for the change.
Save the comment prompt.
Search for the comment text from DPS search.
The comment prompt, tooltip, search result, or configuration comment field is visible.
```

### Validate - Basket-value co-funding upload

#### Slide 32 - Upload HungerStation basket-value co-funding CSV

- Source slide: `32`
- Suggested source path: `src/logged/dps/validate/co-funding/hungerstation/upload-hungerstation-basket-value-co-funding-csv.case.md`
- Automation status: `runtime candidate`

```text
Upload HungerStation basket-value co-funding CSV.

Upload a basket-value co-funding CSV from the Validate tab.

Open the Validate tab.
Open the Co-Funding menu.
Download the template CSV.
Fill the CSV fields and save the file.
Choose the saved CSV file.
Upload the CSV file when the file is complete and loaded properly.
The co-funding template, upload control, or CSV validation state is visible.
```

### Context and vocabulary fragments

#### Slide 33 - Basket-value co-funding CSV field rules

- Source slide: `33`
- Suggested source path: `src/logged/dps/validate/co-funding/hungerstation/basket-value-co-funding-csv-field-rules.context.md`
- Automation status: `context/vocabulary`

```text
Basket-value co-funding CSV field rules.

CSV rows may identify vendors by vendor_id or chain_id.
Start date and end date use YYYY-MM-DD and are inclusive.
Basket value minimum and maximum thresholds are inclusive.
Funding amount values are numeric with two possible decimals.
Campaign, incentive experiment, and subscription IDs connect the row to the target assignment.
The same campaign or subscription must not overlap date ranges for the same vendor or chain.
Descendant specs can use this vocabulary or rule without repeating it.
```

#### Slide 36 - Vendor group filter vocabulary

- Source slide: `36`
- Suggested source path: `src/logged/dps/assignments/vendor-filters/vendor-group-filter-vocabulary.context.md`
- Automation status: `context/vocabulary`

```text
Vendor group filter vocabulary.

Available filters include AB Test, Activation Date, Chain ID, Chain name, Customer Types, Delivery Types, Key Account, Marketing Tag, Name, Tags, Vendor IDs, Vertical Type, Zone IDs, and Zone Names.
Do not use Price Scheme IDs because it is deprecated.
Descendant specs can use this vocabulary or rule without repeating it.
```

### Price Schemes - Components

#### Slide 40 - Open create component flow

- Source slide: `40`
- Suggested source path: `src/logged/dps/price-schemes/components/open-create-component-flow.case.md`
- Automation status: `runtime candidate`

```text
Open create component flow.

Open the create-new-component form for a selected component type.

Open Price Schemes.
Open Components.
Choose the component type of interest.
Create a new component.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

#### Slide 43 - Create distance-based Delivery Fee component

- Source slide: `43`
- Suggested source path: `src/logged/dps/price-schemes/components/delivery-fee/create-distance-based-delivery-fee-component.case.md`
- Automation status: `runtime candidate`

```text
Create distance-based Delivery Fee component.

Create a distance-based Delivery Fee component.

Fill "Base Component Name" with a meaningful unique value.
Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance.
Fill Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold.
Click Add More Intervals if additional Drive Distance/ Drive Time thresholds are needed.
Click Remove to take off unwanted thresholds.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 44 - Create flat Delivery Fee component

- Source slide: `44`
- Suggested source path: `src/logged/dps/price-schemes/components/delivery-fee/create-flat-delivery-fee-component.case.md`
- Automation status: `runtime candidate`

```text
Create flat Delivery Fee component.

Create a flat Delivery Fee component.

Fill "Base Component Name" with a meaningful unique value.
Check the Flat Delivery Fee box.
Set the Delivery Fee.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 48 - Select Minimum Order Value type

- Source slide: `48`
- Suggested source path: `src/logged/dps/price-schemes/components/minimum-order-value/select-minimum-order-value-type.case.md`
- Automation status: `runtime candidate`

```text
Select Minimum Order Value type.

Choose the Minimum Order Value type before configuring the component.

Open the Minimum Order Value component create form.
Open the MOV Type selector.
Choose one MOV type: Drive Distance Dependent, Drive Time Dependent, Fleet Delay Dependent, or Flat MOV.
Confirm that the form displays the fields for the selected MOV type.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 49 - Create flat MOV component

- Source slide: `49`
- Suggested source path: `src/logged/dps/price-schemes/components/minimum-order-value/create-flat-mov-component.case.md`
- Automation status: `runtime candidate`

```text
Create flat MOV component.

Create a flat Minimum Order Value component.

Fill "Base Component Name" with a meaningful unique value.
Fill a Minimum Order Value.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 50 - Create drive distance or drive time MOV component

- Source slide: `50`
- Suggested source path: `src/logged/dps/price-schemes/components/minimum-order-value/create-drive-distance-or-drive-time-mov-component.case.md`
- Automation status: `runtime candidate`

```text
Create drive distance or drive time MOV component.

Create a distance- or time-dependent Minimum Order Value component.

Fill "Base Component Name" with a meaningful unique value.
Activate Fleet Delay to setup a MOV adjustment per Distance/Time Segment based on a Fleet Delay time.
Fill Drive Time/Distance thresholds with the Minimum Order Value corresponding to said threshold.
Click Add Drive Distance/Time Interval if additional Drive Time/Drive Distance thresholds are needed.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 51 - Create fleet delay MOV component

- Source slide: `51`
- Suggested source path: `src/logged/dps/price-schemes/components/minimum-order-value/create-fleet-delay-mov-component.case.md`
- Automation status: `runtime candidate`

```text
Create fleet delay MOV component.

Create a fleet-delay-dependent Minimum Order Value component.

Fill "Base Component Name" with a meaningful unique value.
Fill a Flat Minimum Order Value.
Fill Fleet Delay thresholds with the Minimum Order Value corresponding to said threshold.
Click Add Fleet Delay Intervals if additional Fleet Delay thresholds are needed.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 52 - Configure flat Small Basket Fee

- Source slide: `52`
- Suggested source path: `src/logged/dps/price-schemes/components/minimum-order-value/small-basket-fee/configure-flat-small-basket-fee.case.md`
- Automation status: `runtime candidate`

```text
Configure flat Small Basket Fee.

Configure a flat Small Basket Fee on a Minimum Order Value component.

Activate the Small Order Fee toggle.
Set a Hard MOV (lowest allowed basket value) and a Soft Small Basket Fee Cap (maximum value that can be added to reach the MOV).
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 53 - Configure distance-based Small Basket Fee

- Source slide: `53`
- Suggested source path: `src/logged/dps/price-schemes/components/minimum-order-value/small-basket-fee/configure-distance-based-small-basket-fee.case.md`
- Automation status: `runtime candidate`

```text
Configure distance-based Small Basket Fee.

Configure a distance-based Small Basket Fee on a Minimum Order Value component.

Activate the Distance Based SBF toggle.
Set a: - Soft MOV: basket value to reach for allowing an order - Hard MOV: lowest allowed basket value - Small Basket Fee Cap: maximum value that can be added to reach the MOV.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 57 - Create percentage Fleet Delay Fee - basic fields

- Source slide: `57`
- Suggested source path: `src/logged/dps/price-schemes/components/fleet-delay-fee/create-percentage-fleet-delay-fee-basic-fields.case.md`
- Automation status: `runtime candidate`

```text
Create percentage Fleet Delay Fee - basic fields.

Start a percentage Fleet Delay Fee component.

Fill "Base Component Name" with a meaningful unique value.
Select Percentage for the type.
Optionally, fill range(s) for Surcharge and/or Discount. These will make sure that the total Surcharge or Discount will remain within this range no matter the percentage applied.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 58 - Create percentage Fleet Delay Fee - thresholds

- Source slide: `58`
- Suggested source path: `src/logged/dps/price-schemes/components/fleet-delay-fee/create-percentage-fleet-delay-fee-thresholds.case.md`
- Automation status: `runtime candidate`

```text
Create percentage Fleet Delay Fee - thresholds.

Configure distance/time and fleet-delay thresholds for a percentage Fleet Delay Fee.

Optionally, import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful when creating similar component setup.
Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest.
Set Drive Distance range and Add More Intervals if needed.
Set Fleet Delay Thresholds and Add More Intervals if needed.
Set Delivery Fee Surcharge/Discount Percentage value for each Minute or Kilometer range(s).
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 59 - Create absolute Fleet Delay Fee

- Source slide: `59`
- Suggested source path: `src/logged/dps/price-schemes/components/fleet-delay-fee/create-absolute-fleet-delay-fee.case.md`
- Automation status: `runtime candidate`

```text
Create absolute Fleet Delay Fee.

Create an absolute Fleet Delay Fee component.

Fleet Delay Fee Absolute Type.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 63 - Create Basket Value delivery deal component

- Source slide: `63`
- Suggested source path: `src/logged/dps/price-schemes/components/basket-value/create-basket-value-delivery-deal-component.case.md`
- Automation status: `runtime candidate`

```text
Create Basket Value delivery deal component.

Create a Basket Value based delivery deal component.

Fill "Base Component Name" with a meaningful unique value.
Define Basket Value ranges and associate each range to a Delivery Fee Surcharge/Discount.
Add More Values if more range(s) is (are) needed.
Remove to drop a range and its associated Surchage/Discount.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 66 - Create absolute Service Fee component

- Source slide: `66`
- Suggested source path: `src/logged/dps/price-schemes/components/service-fee/create-absolute-service-fee-component.case.md`
- Automation status: `runtime candidate`

```text
Create absolute Service Fee component.

Create an absolute Service Fee component.

Fill "Base Component Name" with a meaningful unique value.
Select Absolute for the type.
Set the desired Service Fee value.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 67 - Create percentage Service Fee component

- Source slide: `67`
- Suggested source path: `src/logged/dps/price-schemes/components/service-fee/create-percentage-service-fee-component.case.md`
- Automation status: `runtime candidate`

```text
Create percentage Service Fee component.

Create a percentage Service Fee component with optional min and max caps.

Fill "Base Component Name" with a meaningful unique value.
Select Percentage for the type.
Set the desired Service Fee value as a percentage of the Basket Value.
Optionally, set the Minimum and Maximum values for the Service Fee.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 70 - Create Priority Fee component

- Source slide: `70`
- Suggested source path: `src/logged/dps/price-schemes/components/priority-fee/create-priority-fee-component.case.md`
- Automation status: `runtime candidate`

```text
Create Priority Fee component.

Create a Priority Fee component.

Fill "Base Component Name" with a meaningful unique value.
Set the desired Priority Fee as a percentage of DBDF + Fleet Delay.
Optionally, set Minimum and Maximum Priority Fee values.
Save the component.
The reordered priority list remains visible after saving.
```

#### Slide 73 - Create Saver Fee component

- Source slide: `73`
- Suggested source path: `src/logged/dps/price-schemes/components/saver-fee/create-saver-fee-component.case.md`
- Automation status: `runtime candidate`

```text
Create Saver Fee component.

Create a Saver Fee component.

Fill "Base Component Name" with a meaningful unique value.
Set the desired Saver Fee calculated as a percentage of Distance Based Delivery Fee.
Optionally, set Minimum and Maximum Saver Fee values.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 76 - Create Bad Weather Surcharge component

- Source slide: `76`
- Suggested source path: `src/logged/dps/price-schemes/components/bad-weather-surcharge/create-bad-weather-surcharge-component.case.md`
- Automation status: `runtime candidate`

```text
Create Bad Weather Surcharge component.

Create a Bad Weather Surcharge component.

Fill "Base Component Name" with a meaningful unique value.
Set Surcharge values according to the weather condition and severity.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 79 - Create Long Distance Fee component

- Source slide: `79`
- Suggested source path: `src/logged/dps/price-schemes/components/long-distance-fee/create-long-distance-fee-component.case.md`
- Automation status: `runtime candidate`

```text
Create Long Distance Fee component.

Create a Long Distance Fee component.

Fill "Base Component Name" with a meaningful unique value.
Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance.
Fill Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold.
Fill Fee for the desired Drive Distance or Drive Time tier.
Click Add More Intervals if additional Drive Distance/ Drive Time thresholds are needed.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 82 - Create Payment Method Fee component

- Source slide: `82`
- Suggested source path: `src/logged/dps/price-schemes/components/payment-method-fee/create-payment-method-fee-component.case.md`
- Automation status: `runtime candidate`

```text
Create Payment Method Fee component.

Create a Payment Method Fee component for Cash on Delivery.

Fill "Base Component Name" with a meaningful unique value.
Set fee in absolute value for payment method 'Cash on Delivery'.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 85 - Create absolute Logistics Fee component

- Source slide: `85`
- Suggested source path: `src/logged/dps/price-schemes/components/logistics-fee/create-absolute-logistics-fee-component.case.md`
- Automation status: `runtime candidate`

```text
Create absolute Logistics Fee component.

Create an absolute Logistics Fee component.

Fill "Base Component Name" with a meaningful unique value.
Select Absolute for the type.
Set the desired Logistics Fee value.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

#### Slide 86 - Create percentage Logistics Fee component

- Source slide: `86`
- Suggested source path: `src/logged/dps/price-schemes/components/logistics-fee/create-percentage-logistics-fee-component.case.md`
- Automation status: `runtime candidate`

```text
Create percentage Logistics Fee component.

Create a percentage Logistics Fee component with optional min and max caps.

Fill "Base Component Name" with a meaningful unique value.
Select Percentage for the type.
Set the desired Logistics Fee value as a percentage of the Basket Value.
Optionally, set the Minimum and Maximum values for the Logistics Fee.
Save the component.
A save confirmation or comment prompt appears.
The created or updated component appears in the relevant table.
```

### Assignments - Component requirements

#### Slide 88 - Open component requirements matrix for scheme assignments

- Source slide: `88`
- Suggested source path: `src/logged/dps/assignments/component-requirements/open-component-requirements-matrix-for-scheme-assignments.case.md`
- Automation status: `runtime candidate`

```text
Open component requirements matrix for scheme assignments.

Open the matrix that explains which components are required by each scheme assignment.

In DPS select settings on top left corner that is before the global entity id.
This provides a clear overview of the requirements of each component (columns) within all scheme assignments (rows). It's a helpful reference when creating or reviewing scheme assignments.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

### Assignments - Automatic Scheme Assignment

#### Slide 91 - Open create Automatic Assignment flow

- Source slide: `91`
- Suggested source path: `src/logged/dps/assignments/automatic-assignment/open-create-automatic-assignment-flow.case.md`
- Automation status: `runtime candidate`

```text
Open create Automatic Assignment flow.

Open the create-new Automatic Assignment form.

Automatic Assignments.
Create New Assignment.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

#### Slide 92 - Configure Automatic Assignment basics

- Source slide: `92`
- Suggested source path: `src/logged/dps/assignments/automatic-assignment/configure-automatic-assignment-basics.case.md`
- Automation status: `runtime candidate`

```text
Configure Automatic Assignment basics.

Configure the basic fields, target metric, vendor filters, and components for an Automatic Assignment.

Set a meaningful Assignment Name.
Optionally, set a Priority to the ASA.
Optionally, select a Target Metric and set a Target value or metric to the ASA.
Add Filter to select the vendor(s) to be associated with the ASA.
Select components to be associated with the filtered vendor(s).
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 93 - Add Automatic Assignment condition parameters

- Source slide: `93`
- Suggested source path: `src/logged/dps/assignments/automatic-assignment/add-automatic-assignment-condition-parameters.case.md`
- Automation status: `runtime candidate`

```text
Add Automatic Assignment condition parameters.

Add location and time-based condition parameters to an Automatic Assignment.

Optionally, add Condition if ASA requires a configuration conditioned by location and/or time.
When the condition is active, in the 'Priority' tab, select a component to associate with the condition(s).
When the condition is active, add Parameter to add Customer Location and/or Time Recurrence condition(s) Warning: It is possible to add multiple Time Recurrence parameters for detailed time-related configurations.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 94 - Configure Automatic Assignment HVA, location, and daily recurrence

- Source slide: `94`
- Suggested source path: `src/logged/dps/assignments/automatic-assignment/configure-automatic-assignment-hva-location-and-daily-recurrence.case.md`
- Automation status: `runtime candidate`

```text
Configure Automatic Assignment HVA, location, and daily recurrence.

Configure HVA, customer location, and daily time recurrence for an Automatic Assignment.

When conditions are active, select a High Value Action if required.
When customer location is active, select a location in the Customer Location tab.
When time recurrence is active, select Repeat Daily.
Set the daily Start Time and End Time.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 95 - Configure Automatic Assignment weekly recurrence

- Source slide: `95`
- Suggested source path: `src/logged/dps/assignments/automatic-assignment/configure-automatic-assignment-weekly-recurrence.case.md`
- Automation status: `runtime candidate`

```text
Configure Automatic Assignment weekly recurrence.

Configure weekly recurrence for an Automatic Assignment.

When time recurrence is active, select Repeat Weekly.
Toggle All Day on for full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 96 - Save Automatic Assignment and order priorities

- Source slide: `96`
- Suggested source path: `src/logged/dps/assignments/automatic-assignment/save-automatic-assignment-and-order-priorities.case.md`
- Automation status: `runtime candidate`

```text
Save Automatic Assignment and order priorities.

Save an Automatic Assignment and adjust condition priority order.

If necessary, create another priority with Add Condition.
Drag priorities into the desired order.
Verify that priorities at the top take precedence.
Save the automatic assignment.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 97 - Open ASA priority editor

- Source slide: `97`
- Suggested source path: `src/logged/dps/assignments/automatic-assignment/priority/open-asa-priority-editor.case.md`
- Automation status: `runtime candidate`

```text
Open ASA priority editor.

Open the priority editor for Automatic Assignments.

Open Automatic Assignments.
Click Edit Priority.
The reordered priority list remains visible after saving.
```

#### Slide 98 - Reorder ASA priority

- Source slide: `98`
- Suggested source path: `src/logged/dps/assignments/automatic-assignment/priority/reorder-asa-priority.case.md`
- Automation status: `runtime candidate`

```text
Reorder ASA priority.

Reorder Automatic Assignment priority and save the changes.

Drag an Automatic Assignment to the desired priority rank.
Save the priority changes.
The reordered priority list remains visible after saving.
```

#### Slide 154 - Configure Price Elasticity import settings

- Source slide: `154`
- Suggested source path: `src/logged/dps/assignments/experiments/import-asa/price-elasticity/experiment-import-automatic-assignment-for-price-elasticity-test-2-3.case.md`
- Automation status: `runtime candidate`

```text
Configure Price Elasticity import settings.

Complete ASA import settings for a price elasticity test.

Set up the percentage for each Variant as a ratio of Control.
Click Continue To Rounding Logic.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Assignments - Component Overrides

#### Slide 101 - Open create Component Override flow

- Source slide: `101`
- Suggested source path: `src/logged/dps/assignments/component-overrides/open-create-component-override-flow.case.md`
- Automation status: `runtime candidate`

```text
Open create Component Override flow.

Open the create-new Component Override form.

Open Automatic Assignments.
Select the component type to override.
Create a new override.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

#### Slide 102 - Open Component Override priority editor

- Source slide: `102`
- Suggested source path: `src/logged/dps/assignments/component-overrides/priority/open-component-override-priority-editor.case.md`
- Automation status: `runtime candidate`

```text
Open Component Override priority editor.

Open the priority editor for component overrides.

Select a component override.
Click Edit Priority.
The reordered priority list remains visible after saving.
```

#### Slide 103 - Reorder Component Override priority

- Source slide: `103`
- Suggested source path: `src/logged/dps/assignments/component-overrides/priority/reorder-component-override-priority.case.md`
- Automation status: `runtime candidate`

```text
Reorder Component Override priority.

Reorder Component Override priority and save the changes.

Drag a component override to the desired priority rank.
Save the priority changes.
The reordered priority list remains visible after saving.
```

#### Slide 105 - Create Service Fee Override rule

- Source slide: `105`
- Suggested source path: `src/logged/dps/assignments/component-overrides/service-fee/create-service-fee-override-rule.case.md`
- Automation status: `runtime candidate`

```text
Create Service Fee Override rule.

Create a Service Fee Override rule.

Set a meaningful Service Fee Override Rule Name.
Optionally, set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Service Fee Override.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 107 - Create Priority Fee Override rule

- Source slide: `107`
- Suggested source path: `src/logged/dps/assignments/component-overrides/priority-fee/create-priority-fee-override-rule.case.md`
- Automation status: `runtime candidate`

```text
Create Priority Fee Override rule.

Create a Priority Fee Override rule.

Set a meaningful Priority Fee Override Rule Name.
Optionally, set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Priority Fee Override.
The reordered priority list remains visible after saving.
```

#### Slide 109 - Create Saver Fee Override rule

- Source slide: `109`
- Suggested source path: `src/logged/dps/assignments/component-overrides/saver-fee/create-saver-fee-override-rule.case.md`
- Automation status: `runtime candidate`

```text
Create Saver Fee Override rule.

Create a Saver Fee Override rule.

Set a meaningful Saver Fee Override Rule Name.
Optionally, set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Saver Fee Override.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 111 - Create Fleet Delay Override rule

- Source slide: `111`
- Suggested source path: `src/logged/dps/assignments/component-overrides/fleet-delay/create-fleet-delay-override-rule.case.md`
- Automation status: `runtime candidate`

```text
Create Fleet Delay Override rule.

Create a Fleet Delay Override rule.

Set a meaningful Fleet Delay Override Rule Name.
Optionally, set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Fleet Delay Override.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 113 - Create Minimum Order Value Override rule

- Source slide: `113`
- Suggested source path: `src/logged/dps/assignments/component-overrides/minimum-order-value/create-minimum-order-value-override-rule.case.md`
- Automation status: `runtime candidate`

```text
Create Minimum Order Value Override rule.

Create a Minimum Order Value Override rule.

Set a meaningful Minimum Order Value Override Rule Name.
Optionally, set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Minimum Order Value Override.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 115 - Create Bad Weather Surcharge Override rule

- Source slide: `115`
- Suggested source path: `src/logged/dps/assignments/component-overrides/bad-weather-surcharge/create-bad-weather-surcharge-override-rule.case.md`
- Automation status: `runtime candidate`

```text
Create Bad Weather Surcharge Override rule.

Create a Bad Weather Surcharge Override rule.

Set a meaningful Bad Weather Surcharge Override Rule Name.
Optionally, set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Bad Weather Surcharge Override.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 117 - Create Payment Method Fee Override rule

- Source slide: `117`
- Suggested source path: `src/logged/dps/assignments/component-overrides/payment-method-fee/create-payment-method-fee-override-rule.case.md`
- Automation status: `runtime candidate`

```text
Create Payment Method Fee Override rule.

Create a Payment Method Fee Override rule.

Set a meaningful Payment Method Fee Override Rule Name.
Optionally, set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Payment Method Fee Override.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 119 - Create Logistics Fee Override rule

- Source slide: `119`
- Suggested source path: `src/logged/dps/assignments/component-overrides/logistics-fee/create-logistics-fee-override-rule.case.md`
- Automation status: `runtime candidate`

```text
Create Logistics Fee Override rule.

Create a Logistics Fee Override rule.

Set a meaningful Logistics Fee Override Rule Name.
Optionally, set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Optionally, add Condition for customer according to your needs.
Save the Logistics Fee Override.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Assignments - Subscriptions

#### Slide 122 - Open create Subscription Rule flow

- Source slide: `122`
- Suggested source path: `src/logged/dps/assignments/subscriptions/open-create-subscription-rule-flow.case.md`
- Automation status: `runtime candidate`

```text
Open create Subscription Rule flow.

Open the create-new Subscription Rule form.

Open Subscriptions.
Create a Subscription Rule.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

#### Slide 123 - Open Subscription priority editor

- Source slide: `123`
- Suggested source path: `src/logged/dps/assignments/subscriptions/priority/open-subscription-priority-editor.case.md`
- Automation status: `runtime candidate`

```text
Open Subscription priority editor.

Open the priority editor for subscription rules.

Open Subscriptions.
Click Edit Priority.
The reordered priority list remains visible after saving.
```

#### Slide 124 - Reorder Subscription priority

- Source slide: `124`
- Suggested source path: `src/logged/dps/assignments/subscriptions/priority/reorder-subscription-priority.case.md`
- Automation status: `runtime candidate`

```text
Reorder Subscription priority.

Reorder subscription rules and save the changes.

Drag a subscription rule to the desired priority rank.
Save the priority changes.
The reordered priority list remains visible after saving.
```

#### Slide 125 - Configure Subscription basics, vendors, co-funding, and components

- Source slide: `125`
- Suggested source path: `src/logged/dps/assignments/subscriptions/configuration/subscriptions-1-6.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscription basics, vendors, co-funding, and components.

Configure and save a Subscription Rule.

Fill "Subscription Rule Name" with a meaningful unique value.
Optionally, set a Priority to the Subscription.
Add a vendor filter for the vendors associated with the subscription.
Optionally, adjust the Co-funding cursor to define the benefit's funding share.
Select the components associated with the filtered vendors.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 126 - Add Subscription condition parameters

- Source slide: `126`
- Suggested source path: `src/logged/dps/assignments/subscriptions/configuration/subscriptions-2-6.case.md`
- Automation status: `runtime candidate`

```text
Add Subscription condition parameters.

Configure and save a Subscription Rule.

Optionally, add Condition if the Subscription requires a configuration conditioned by location, time, and/or HVA.
When the condition is active, in the 'Priority' tab, select a Component to associate with the condition(s).
When the condition is active, add Parameter to add Customer Location, Time Recurrence, and/or HVA condition(s) Warning: It is possible to add multiple Time Recurrence parameters for detailed time-related configurations.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 127 - Configure Subscription location and daily recurrence

- Source slide: `127`
- Suggested source path: `src/logged/dps/assignments/subscriptions/configuration/subscriptions-3-6.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscription location and daily recurrence.

Configure and save a Subscription Rule.

When customer location is active, select a location in the Customer Location tab.
When time recurrence is active, select Repeat Daily.
Set Start Time and End Time for the daily configuration.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 128 - Configure Subscription weekly recurrence

- Source slide: `128`
- Suggested source path: `src/logged/dps/assignments/subscriptions/configuration/subscriptions-4-6.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscription weekly recurrence.

Configure and save a Subscription Rule.

When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 129 - Configure Subscription HVA condition

- Source slide: `129`
- Suggested source path: `src/logged/dps/assignments/subscriptions/configuration/subscriptions-5-6.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscription HVA condition.

Configure and save a Subscription Rule.

When HVA condition is active, select the subject to which the HVA condition applies.
Set whether Number of Orders is less than should be checked.
Fill the Number of Orders threshold when checked.
Set whether Days since first order is less than should be checked.
Fill the Days since first order threshold when checked.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 130 - Save Subscription rule and order priorities

- Source slide: `130`
- Suggested source path: `src/logged/dps/assignments/subscriptions/configuration/subscriptions-6-6.case.md`
- Automation status: `runtime candidate`

```text
Save Subscription rule and order priorities.

Configure and save a Subscription Rule.

Create another priority with Add Condition if needed.
Drag priorities into the desired order.
Confirm that higher priorities appear above lower priorities.
Save the subscription rule.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Assignments - Campaigns

#### Slide 133 - Open create Campaign flow

- Source slide: `133`
- Suggested source path: `src/logged/dps/assignments/campaigns/open-create-campaign-flow.case.md`
- Automation status: `runtime candidate`

```text
Open create Campaign flow.

Open the create-new Campaign form.

Open Campaigns.
Create a new campaign.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

#### Slide 134 - Open Campaign priority editor

- Source slide: `134`
- Suggested source path: `src/logged/dps/assignments/campaigns/priority/open-campaign-priority-editor.case.md`
- Automation status: `runtime candidate`

```text
Open Campaign priority editor.

Open the priority editor for campaigns.

Open Campaigns.
Click Edit Priority.
The reordered priority list remains visible after saving.
```

#### Slide 135 - Reorder Campaign priority

- Source slide: `135`
- Suggested source path: `src/logged/dps/assignments/campaigns/priority/reorder-campaign-priority.case.md`
- Automation status: `runtime candidate`

```text
Reorder Campaign priority.

Reorder campaigns and save the changes.

Drag a campaign to the desired priority rank.
Save the priority changes.
The reordered priority list remains visible after saving.
```

#### Slide 136 - Configure Campaign basics

- Source slide: `136`
- Suggested source path: `src/logged/dps/assignments/campaigns/configuration/campaigns-1-7.case.md`
- Automation status: `runtime candidate`

```text
Configure Campaign basics.

Configure and save a Campaign.

Turn on "Activate Campaign" when the campaign should be active.
Fill "Campaign Name" with a meaningful unique value.
Optionally, set a Priority to the Campaign.
Set Start Date and End Date for defining the duration of the campaign.
Optionally, add Parameter if the campaign is based on HVA, Customer Location and/or Time Recurrence.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 137 - Configure Campaign location and daily recurrence

- Source slide: `137`
- Suggested source path: `src/logged/dps/assignments/campaigns/configuration/campaigns-2-7.case.md`
- Automation status: `runtime candidate`

```text
Configure Campaign location and daily recurrence.

Configure and save a Campaign.

When the condition is active, select a Location in the Customer Location tab if the Parameter is active.
When the condition is active, select Repeat Daily for configuring Time Recurrence that happens on a constant daily basis.
When the condition is active, set a Start Time and an End Time for the Daily configuration.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 138 - Configure Campaign weekly recurrence

- Source slide: `138`
- Suggested source path: `src/logged/dps/assignments/campaigns/configuration/campaigns-3-7.case.md`
- Automation status: `runtime candidate`

```text
Configure Campaign weekly recurrence.

Configure and save a Campaign.

When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 139 - Configure Campaign HVA condition

- Source slide: `139`
- Suggested source path: `src/logged/dps/assignments/campaigns/configuration/campaigns-4-7.case.md`
- Automation status: `runtime candidate`

```text
Configure Campaign HVA condition.

Configure and save a Campaign.

When HVA condition is active, select the subject to which the HVA condition applies.
Set whether Number of Orders is less than should be checked.
Fill the Number of Orders threshold when checked.
Set whether Days since first order is less than should be checked.
Fill the Days since first order threshold when checked.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 140 - Configure Campaign vendors and co-funding

- Source slide: `140`
- Suggested source path: `src/logged/dps/assignments/campaigns/configuration/campaigns-5-7.case.md`
- Automation status: `runtime candidate`

```text
Configure Campaign vendors and co-funding.

Configure and save a Campaign.

Add a filter to select vendors associated with the campaign.
Fill values according to the selected filter type.
Optionally adjust the co-funding cursor to define the benefit funding share.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 141 - Configure Campaign override components and save

- Source slide: `141`
- Suggested source path: `src/logged/dps/assignments/campaigns/configuration/campaigns-6-7.case.md`
- Automation status: `runtime candidate`

```text
Configure Campaign override components and save.

Configure and save a Campaign.

Select Delivery Fee, Minimum Order Value, or Basket Value Fee components to act as override components for the campaign duration.
Save the campaign.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 142 - Configure Campaign customer attributes condition

- Source slide: `142`
- Suggested source path: `src/logged/dps/assignments/campaigns/configuration/configure-campaign-customer-attributes-condition.case.md`
- Automation status: `runtime candidate`

```text
Configure Campaign customer attributes condition.

Configure and save a Campaign.

Under Conditions, add the Customer Attributes parameter.
Select one or more attributes.
Select Range or Exact.
Fill From and To values, or fill the exact value.
Select values to target.
Check Include Null Values if users with no attribute value should be included.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Assignments - Experiment import and traffic setup

#### Slide 152 - Import ASA as Experiment target groups

- Source slide: `152`
- Suggested source path: `src/logged/dps/assignments/experiments/import-asa/import-asa-as-experiment-target-groups.case.md`
- Automation status: `runtime candidate`

```text
Import ASA as Experiment target groups.

Import an Automatic Assignment as experiment target groups.

Choose an Automatic Assignment.
Click Import As.
Select Automatic Assignment Target Groups.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 153 - Import ASA for Price Elasticity test

- Source slide: `153`
- Suggested source path: `src/logged/dps/assignments/experiments/import-asa/import-asa-for-price-elasticity-test.case.md`
- Automation status: `runtime candidate`

```text
Import ASA for Price Elasticity test.

Import an Automatic Assignment to populate target groups and variant delivery-fee values for a price elasticity test.

Choose an Automatic Assignment.
Click Import As.
Select ASA for Price Elasticity Test.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 155 - Configure Price Elasticity rounding logic

- Source slide: `155`
- Suggested source path: `src/logged/dps/assignments/experiments/import-asa/price-elasticity/configure-price-elasticity-rounding-logic.case.md`
- Automation status: `runtime candidate`

```text
Configure Price Elasticity rounding logic.

Complete ASA import settings for a price elasticity test.

Select Round Logic Rule to be applied on Variants based on the percentage defined in the previous steps.
Set Minimum and Maximum: result values located out of the set scope, will round to the closest Minimum or Maximum.
Select the Rounding Resolution: the result value will be rounded towards the set Rounding Resolution.
Set Post-Rounding Reduction: a value applied as a subtraction to the result value.
Click Import Variations once setup is complete.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 156 - Toggle unequal traffic split

- Source slide: `156`
- Suggested source path: `src/logged/dps/assignments/experiments/traffic-split/toggle-unequal-traffic-split.case.md`
- Automation status: `runtime candidate`

```text
Toggle unequal traffic split.

Enable or disable unequal traffic split for an experiment.

Open the experiment configuration.
Toggle unequal traffic split on or off according to the experiment risk profile.
Confirm that participant share controls reflect the selected split mode.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Assignments - Standard Experiments

#### Slide 159 - Open create Standard Experiment flow

- Source slide: `159`
- Suggested source path: `src/logged/dps/assignments/experiments/standard/open-create-standard-experiment-flow.case.md`
- Automation status: `runtime candidate`

```text
Open create Standard Experiment flow.

Open the create-new Standard Experiment form.

Open Experiments.
Choose Standard Experiments.
Create a new experiment.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

#### Slide 160 - Configure Standard Experiment basics

- Source slide: `160`
- Suggested source path: `src/logged/dps/assignments/experiments/standard/configuration/standard-experiments-1-8.case.md`
- Automation status: `runtime candidate`

```text
Configure Standard Experiment basics.

Configure and save a Standard Experiment.

Turn on "Activate Experiment" when the experiment should be active.
Fill "Experiment Name" with a meaningful unique value.
Define an Experiment Hypothesis.
Select an Experiment Objective.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 161 - Configure Standard Experiment zones and parent verticals

- Source slide: `161`
- Suggested source path: `src/logged/dps/assignments/experiments/standard/configuration/standard-experiments-2-8.case.md`
- Automation status: `runtime candidate`

```text
Configure Standard Experiment zones and parent verticals.

Configure and save a Standard Experiment.

Select AB Test.
Select Zones for the experiment.
Optionally, select Parent Verticals for the experiment.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 162 - Configure Standard Experiment variations and participant share

- Source slide: `162`
- Suggested source path: `src/logged/dps/assignments/experiments/standard/configuration/standard-experiments-3-8.case.md`
- Automation status: `runtime candidate`

```text
Configure Standard Experiment variations and participant share.

Configure and save a Standard Experiment.

Set the Number of Variations for the experiment.
Set Total Participant Share.
Optionally select an ASA to import configuration from.
Click Import after selecting an ASA.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 163 - Configure Standard Experiment vendors and parameters

- Source slide: `163`
- Suggested source path: `src/logged/dps/assignments/experiments/standard/configuration/standard-experiments-4-8.case.md`
- Automation status: `runtime candidate`

```text
Configure Standard Experiment vendors and parameters.

Configure and save a Standard Experiment.

Add a filter for vendors.
Fill values according to the selected filter type.
Optionally add a parameter for Customer Location or Time Recurrence.
If Customer Location is active, select customer locations.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 164 - Configure Standard Experiment daily recurrence

- Source slide: `164`
- Suggested source path: `src/logged/dps/assignments/experiments/standard/configuration/standard-experiments-5-8.case.md`
- Automation status: `runtime candidate`

```text
Configure Standard Experiment daily recurrence.

Configure and save a Standard Experiment.

When time recurrence is active, select Repeat Daily.
Set Start Time and End Time for the daily configuration.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 165 - Configure Standard Experiment weekly recurrence

- Source slide: `165`
- Suggested source path: `src/logged/dps/assignments/experiments/standard/configuration/standard-experiments-6-8.case.md`
- Automation status: `runtime candidate`

```text
Configure Standard Experiment weekly recurrence.

Configure and save a Standard Experiment.

When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 166 - Configure Standard Experiment components per variation

- Source slide: `166`
- Suggested source path: `src/logged/dps/assignments/experiments/standard/configuration/standard-experiments-7-8.case.md`
- Automation status: `runtime candidate`

```text
Configure Standard Experiment components per variation.

Configure and save a Standard Experiment.

Add a Component Type for the experiment.
Select a component for Control.
Select components for each Variation for every added component type.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 167 - Save Standard Experiment and target groups

- Source slide: `167`
- Suggested source path: `src/logged/dps/assignments/experiments/standard/configuration/standard-experiments-8-8.case.md`
- Automation status: `runtime candidate`

```text
Save Standard Experiment and target groups.

Configure and save a Standard Experiment.

Add another Target Group if needed.
Save the experiment.
To stop an experiment later, toggle Activate Experiment off and save the experiment.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Assignments - Incentive Experiments

#### Slide 171 - Open create Incentive Experiment flow

- Source slide: `171`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/open-create-incentive-experiment-flow.case.md`
- Automation status: `runtime candidate`

```text
Open create Incentive Experiment flow.

Open the create-new Incentive Experiment form.

Open Experiments.
Choose Incentive Experiments.
Create a new experiment.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

#### Slide 172 - Configure Incentive Experiment basics

- Source slide: `172`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/configuration/incentive-experiments-1-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Incentive Experiment basics.

Configure and save an Incentive Experiment.

Turn on "Activate Experiment" when the experiment should be active.
Fill "Experiment Name" with a meaningful unique value.
Define an Experiment Hypothesis.
Select an Experiment Objective.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 173 - Configure Incentive Experiment zones and parent verticals

- Source slide: `173`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/configuration/incentive-experiments-2-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Incentive Experiment zones and parent verticals.

Configure and save an Incentive Experiment.

Select AB Test.
Select Zones for the experiment.
Optionally, select Parent Verticals for the experiment.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 174 - Configure Incentive Experiment variations, incentive flag, and import

- Source slide: `174`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/configuration/incentive-experiments-3-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Incentive Experiment variations, incentive flag, and import.

Configure and save an Incentive Experiment.

Set the Number of Variations for the experiment.
Set Total Participant Share.
Check Is Incentive for Control or Variant records that should return strikethrough incentive prices.
Ensure at least one variant is marked as incentive.
Optionally select an ASA to import configuration from.
Click Import after selecting an ASA.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 175 - Configure Incentive Experiment vendors and parameters

- Source slide: `175`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/configuration/incentive-experiments-4-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Incentive Experiment vendors and parameters.

Configure and save an Incentive Experiment.

Add a filter for vendors.
Fill values according to the selected filter type.
Optionally add a parameter for HVA, Customer Location, or Time Recurrence.
If Customer Location is active, select customer locations.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 176 - Configure Incentive Experiment daily recurrence

- Source slide: `176`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/configuration/incentive-experiments-5-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Incentive Experiment daily recurrence.

Configure and save an Incentive Experiment.

When time recurrence is active, select Repeat Daily.
Set Start Time and End Time for the daily configuration.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 177 - Configure Incentive Experiment weekly recurrence

- Source slide: `177`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/configuration/incentive-experiments-6-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Incentive Experiment weekly recurrence.

Configure and save an Incentive Experiment.

When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 178 - Configure Incentive Experiment components per variation

- Source slide: `178`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/configuration/incentive-experiments-7-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Incentive Experiment components per variation.

Configure and save an Incentive Experiment.

Add a Component Type for the experiment.
Select a component for Control.
Select components for each Variation for every added component type.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 179 - Configure Incentive Experiment HVA condition

- Source slide: `179`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/configuration/incentive-experiments-8-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Incentive Experiment HVA condition.

Configure and save an Incentive Experiment.

When HVA condition is active, select the subject to which the HVA condition applies.
Set whether Number of Orders is less than should be checked.
Fill the Number of Orders threshold when checked.
Set whether Days since first order is less than should be checked.
Fill the Days since first order threshold when checked.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 180 - Save Incentive Experiment and target groups

- Source slide: `180`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/configuration/incentive-experiments-9-10.case.md`
- Automation status: `runtime candidate`

```text
Save Incentive Experiment and target groups.

Configure and save an Incentive Experiment.

Add another Target Group if needed.
Save the experiment.
To stop an experiment later, toggle Activate Experiment off and save the experiment.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 181 - Configure Incentive Experiment customer attributes condition

- Source slide: `181`
- Suggested source path: `src/logged/dps/assignments/experiments/incentive/configuration/configure-incentive-experiment-customer-attributes-condition.case.md`
- Automation status: `runtime candidate`

```text
Configure Incentive Experiment customer attributes condition.

Configure and save an Incentive Experiment.

Under Conditions, add the Customer Attributes parameter.
Select one or more attributes.
Select Range or Exact.
Fill From and To values, or fill the exact value.
Select values to target.
Check Include Null Values if users with no attribute value should be included.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Assignments - Subscriber Experiments

#### Slide 184 - Open create Subscriber Experiment flow

- Source slide: `184`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/open-create-subscriber-experiment-flow.case.md`
- Automation status: `runtime candidate`

```text
Open create Subscriber Experiment flow.

Open the create-new Subscriber Experiment form.

Open Experiments.
Choose Subscriber Experiments.
Create a new experiment.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

#### Slide 185 - Configure Subscriber Experiment basics

- Source slide: `185`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/configuration/subscriber-experiments-1-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscriber Experiment basics.

Configure and save a Subscriber Experiment.

Turn on "Activate Experiment" when the experiment should be active.
Fill "Experiment Name" with a meaningful unique value.
Define an Experiment Hypothesis.
Select an Experiment Objective.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 186 - Configure Subscriber Experiment zones and parent verticals

- Source slide: `186`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/configuration/subscriber-experiments-2-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscriber Experiment zones and parent verticals.

Configure and save a Subscriber Experiment.

Select Zones for the experiment.
Optionally, select Parent Verticals for the experiment.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 187 - Configure Subscriber Experiment variations and participant share

- Source slide: `187`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/configuration/subscriber-experiments-3-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscriber Experiment variations and participant share.

Configure and save a Subscriber Experiment.

Set the Number of Variations for the experiment.
Set Total Participant Share.
Toggle Unequal Variant Split according to need.
Optionally select an ASA to import configuration from or an ASA for Price Elasticity test.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 188 - Configure Subscriber Experiment vendors, parameters, and co-funding mode

- Source slide: `188`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/configuration/subscriber-experiments-4-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscriber Experiment vendors, parameters, and co-funding mode.

Configure and save a Subscriber Experiment.

Add a filter for vendors.
Fill values according to the selected filter type.
Optionally add a parameter for HVA, Customer Location, or Time Recurrence.
If Customer Location is active, select customer locations.
Select Co-Funding Mode: Uniform Across Variants or Inherit Vendor Level Co-Funding.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 189 - Configure Subscriber Experiment daily recurrence

- Source slide: `189`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/configuration/subscriber-experiments-5-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscriber Experiment daily recurrence.

Configure and save a Subscriber Experiment.

When time recurrence is active, select Repeat Daily.
Set Start Time and End Time for the daily configuration.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 190 - Configure Subscriber Experiment weekly recurrence

- Source slide: `190`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/configuration/subscriber-experiments-6-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscriber Experiment weekly recurrence.

Configure and save a Subscriber Experiment.

When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 191 - Configure Subscriber Experiment components per variation

- Source slide: `191`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/configuration/subscriber-experiments-7-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscriber Experiment components per variation.

Configure and save a Subscriber Experiment.

Add a Component Type for the experiment.
Select a component for Control.
Select components for each Variation for every added component type.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 192 - Configure Subscriber Experiment HVA condition

- Source slide: `192`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/configuration/subscriber-experiments-8-10.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscriber Experiment HVA condition.

Configure and save a Subscriber Experiment.

When HVA condition is active, select the subject to which the HVA condition applies.
Set whether Number of Orders is less than should be checked.
Fill the Number of Orders threshold when checked.
Set whether Days since first order is less than should be checked.
Fill the Days since first order threshold when checked.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 193 - Save Subscriber Experiment and target groups

- Source slide: `193`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/configuration/subscriber-experiments-9-10.case.md`
- Automation status: `runtime candidate`

```text
Save Subscriber Experiment and target groups.

Configure and save a Subscriber Experiment.

Add another Target Group if needed.
Save the experiment, save the experiment as draft, or cancel changes.
To stop an experiment later, toggle Activate Experiment off and save the experiment.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 194 - Configure Subscriber Experiment customer attributes condition

- Source slide: `194`
- Suggested source path: `src/logged/dps/assignments/experiments/subscriber/configuration/configure-subscriber-experiment-customer-attributes-condition.case.md`
- Automation status: `runtime candidate`

```text
Configure Subscriber Experiment customer attributes condition.

Configure and save a Subscriber Experiment.

Under Conditions, add the Customer Attributes parameter.
Select one or more attributes.
Select Range or Exact.
Fill From and To values, or fill the exact value.
Select values to target.
Check Include Null Values if users with no attribute value should be included.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Assignments - Specialized experiment modes

#### Slide 197 - Open create Switchback test flow

- Source slide: `197`
- Suggested source path: `src/logged/dps/assignments/experiments/switchback/open-create-switchback-test-flow.case.md`
- Automation status: `runtime candidate`

```text
Open create Switchback test flow.

Open the experiment form used to create a Switchback test.

Open Experiments.
Choose Standard Experiments or Incentive Experiments.
Create a new experiment.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

#### Slide 198 - Enable Switchback test

- Source slide: `198`
- Suggested source path: `src/logged/dps/assignments/experiments/switchback/enable-switchback-test.case.md`
- Automation status: `runtime candidate`

```text
Enable Switchback test.

Enable Switchback Test in a Standard or Incentive Experiment.

Open a Standard or Incentive Experiment configuration.
Activate Switchback Test.
Confirm that Parent Vertical is not selectable for the Switchback test.
Confirm that the test requires 100% of the population for each variant.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 201 - Open create Multi-Armed Bandit test flow

- Source slide: `201`
- Suggested source path: `src/logged/dps/assignments/experiments/multi-armed-bandit/open-create-multi-armed-bandit-test-flow.case.md`
- Automation status: `runtime candidate`

```text
Open create Multi-Armed Bandit test flow.

Open the experiment form used to create a Multi-Armed Bandit test.

Open Experiments.
Choose Standard Experiments or Incentive Experiments.
Create a new experiment.
The expected tab, page, drawer, dialog, form, or editor is visible.
```

#### Slide 202 - Enable Multi-Armed Bandit test

- Source slide: `202`
- Suggested source path: `src/logged/dps/assignments/experiments/multi-armed-bandit/enable-multi-armed-bandit-test.case.md`
- Automation status: `runtime candidate`

```text
Enable Multi-Armed Bandit test.

Enable Multi-Armed Bandit mode in a Standard or Incentive Experiment.

Open a Standard or Incentive Experiment configuration.
Select an Experiment Objective.
Enable Multi-Armed Bandit.
Confirm that variant share behavior is driven by the selected objective.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

#### Slide 206 - Leave component fields empty for Partial Experiment

- Source slide: `206`
- Suggested source path: `src/logged/dps/assignments/experiments/partial/leave-component-fields-empty-for-partial-experiment.case.md`
- Automation status: `runtime candidate`

```text
Leave component fields empty for Partial Experiment.

Configure a Partial Experiment by leaving selected component fields empty.

Open an experiment target group with component fields.
Leave the desired component fields empty.
Confirm that undefined components will be filled from a lower assignment layer.
Use a zero-value component if the intention is to explicitly exclude a component.
A save confirmation or comment prompt appears.
The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.
```

### Validate - Vendors

#### Slide 219 - Filter Vendors in Validate tab

- Source slide: `219`
- Suggested source path: `src/logged/dps/validate/vendors/filter-vendors-in-validate-tab.case.md`
- Automation status: `runtime candidate`

```text
Filter Vendors in Validate tab.

Filter vendors and load their assignment, scheme, and component details.

Select the Validate tab.
Select the Vendors tab.
Click Add Filter to filter vendor based on a selected condition. Multiple filters can be added.
Select a reference value according to the selected filter.
Remove a filter if needed.
Load Vendors once a filter(s) is (are) parameterized.
The Vendors table shows the filtered vendor row and the expected details panel or menu.
```

#### Slide 220 - Edit Vendor filter and open details

- Source slide: `220`
- Suggested source path: `src/logged/dps/validate/vendors/edit-vendor-filter-and-open-details.case.md`
- Automation status: `runtime candidate`

```text
Edit Vendor filter and open details.

Edit vendor filters and open details from the Vendors table.

Edit a filter if its values need to change.
Add another filter if needed.
Open a vendor details row.
Click the three-vertical-points menu to display assignment, scheme, and component details.
The Vendors table shows the filtered vendor row and the expected details panel or menu.
```

#### Slide 221 - Open vendor assignment, scheme, and component details

- Source slide: `221`
- Suggested source path: `src/logged/dps/validate/vendors/open-vendor-assignment-scheme-and-component-details.case.md`
- Automation status: `runtime candidate`

```text
Open vendor assignment, scheme, and component details.

Open assignment, scheme, and component details from a vendor validation result.

Review Assignment Type ordered by priority hierarchy.
Click an Assignment Name to display the vendor assignment.
Review any displayed condition such as time condition, high value action, or customer location.
Click a Scheme or Component to display the vendor scheme or component.
The Vendors table shows the filtered vendor row and the expected details panel or menu.
```

### Validate - DPS Validator

#### Slide 222 - Open DPS Validator

- Source slide: `222`
- Suggested source path: `src/logged/dps/validate/validator/open-dps-validator.case.md`
- Automation status: `runtime candidate`

```text
Open DPS Validator.

Open the DPS Validator and reach the input form.

Open the Validate tab.
Click Validator.
Add Customer, Subscription, and Order Details.
The Validator form accepts the visible customer, subscription, and order inputs.
```

#### Slide 223 - Fill DPS Validator inputs

- Source slide: `223`
- Suggested source path: `src/logged/dps/validate/validator/fill-dps-validator-inputs.case.md`
- Automation status: `runtime candidate`

```text
Fill DPS Validator inputs.

Fill customer, subscription, and order details in DPS Validator.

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
The Validator form accepts the visible customer, subscription, and order inputs.
```

#### Slide 224 - Inspect DPS Validator output

- Source slide: `224`
- Suggested source path: `src/logged/dps/validate/validator/inspect-dps-validator-output.case.md`
- Automation status: `runtime candidate`

```text
Inspect DPS Validator output.

Inspect fee details, assignment origins, IDs, and JSON after validator calculation.

Run the validator calculation.
Review Delivery Fee, Service Fee, and Minimum Order Value sections.
Review the assignments that contributed each fee.
Review any applied Payment Method Fee override.
Click each displayed ID to open its setup.
Open or download the attached JSON for detailed information.
The validator output shows fee sections, contributing assignments, IDs, and JSON details.
```

### Appendix A - External access-request examples

#### Slide 6 - Request DPS Dashboard production access - start request

- Source slide: `6`
- Suggested source path: `src/external/access-request/production/request-dps-dashboard-production-access-start-request.case.md`
- Automation status: `non-runtime example`

```text
Request DPS Dashboard production access - start request.

Request production access for the DPS Dashboard through the access request wizard.

Open the Service Desk application access request form.
Continue from the welcome page.
Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".
Continue to attributes.
Start the attributes step so namespaces can be selected.
The external request review or submission state is visible.
```

#### Slide 7 - Request DPS Dashboard production access - namespace and permissions

- Source slide: `7`
- Suggested source path: `src/external/access-request/production/request-dps-dashboard-production-access-namespace-and-permissions.case.md`
- Automation status: `non-runtime example`

```text
Request DPS Dashboard production access - namespace and permissions.

Complete the production access request with valid namespace and permission selections.

Request GLOBAL as the first namespace.
Add each entity namespace of interest with "+ Namespace".
Do not select ALL as a namespace.
Select either read or write permission.
Fill the reason field.
Continue to review.
Review the request.
Request access when the information is correct.
The external request review or submission state is visible.
```

#### Slide 8 - Request DPS Dashboard staging access - start request

- Source slide: `8`
- Suggested source path: `src/external/access-request/staging/request-dps-dashboard-staging-access-start-request.case.md`
- Automation status: `non-runtime example`

```text
Request DPS Dashboard staging access - start request.

Request staging access for the DPS Dashboard through the access request wizard.

Open the Service Desk application access request form.
Continue from the welcome page.
Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".
Continue to attributes.
Start the attributes step so namespaces can be selected.
The external request review or submission state is visible.
```

#### Slide 9 - Request DPS Dashboard staging access - namespace and permissions

- Source slide: `9`
- Suggested source path: `src/external/access-request/staging/request-dps-dashboard-staging-access-namespace-and-permissions.case.md`
- Automation status: `non-runtime example`

```text
Request DPS Dashboard staging access - namespace and permissions.

Complete the staging access request with the GLOBAL namespace and the required permission.

Add the namespace GLOBAL for staging access.
Do not use another namespace for staging access.
Select either read or write permission.
Fill the reason field.
Continue to review.
Review the request.
Request access when the information is correct.
The external request review or submission state is visible.
```

### Appendix B - External or manual request examples

#### Slide 145 - Request Meal For One setup

- Source slide: `145`
- Suggested source path: `src/external/meal-for-one-requests/request-meal-for-one-setup.context.md`
- Automation status: `context/vocabulary`

```text
Request Meal For One setup.

Meal For One cannot currently be configured from the DPS Dashboard.
Regional or local teams must reach out to DPS engineering for setup.
The request should include time period, vendor IDs or ASA ID, and pricing values for Delivery Fee, Service Fee, and Minimum Order Value.
To check M41 configuration, create a request and specify the configuration of interest.
Descendant specs can use this vocabulary or rule without repeating it.
```

## Source coverage note

This catalogue contains `121` selected source samples from the DPS User Manual extraction: `114` runtime-candidate DPS Dashboard specs and `7` context, vocabulary, or external workflow examples.

Concept-only, glossary, support, and section-divider slides were not rewritten as executable source specs unless they provided vocabulary or workflow context.
