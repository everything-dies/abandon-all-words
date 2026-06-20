# DPS stakeholder human-spec samples

This document shows sample human-written source specs for the slides in the DPS manual that explain how to use the app. These are not generated Gherkin files; they are the intended author-facing syntax sugar that a Vite plugin could compile into Gherkin, Cucumber, and Playwright artifacts.

## Reading guide

- The source text describes visible UI behavior, not implementation details.
- Context is inherited from human-language folder fragments, not YAML or TypeScript config.
- Each section references the source slide from `DPS User Manual (1).pdf`.
- Runtime candidate `no` usually means the slide describes an external access request rather than the DPS Dashboard itself.

## Context fragments

### `samples/src/_context.spec.md`

All specs in this tree describe visible user behavior.

Use human-facing names, labels, tabs, buttons, fields, tables, notifications, and dialogs.
Do not write raw selectors, component implementation details, network calls, database assertions, or fixed sleeps.

Use the compiler vocabulary to turn these sentences into generated Gherkin, Cucumber support code, and Playwright plans.

### `samples/src/logged/_context.spec.md`

All specs under this folder start from an authenticated user session.

Use staging unless a child folder or case explicitly says otherwise.
Use a DPS write persona for write flows and a DPS read persona for read-only validation flows.

### `samples/src/logged/dps/_context.spec.md`

All specs under this folder use the DPS Dashboard.

Start from a visible DPS page.
Work inside the selected country and Global Entity.
When a spec creates a record, use a unique name and assert that the record can be found again from the relevant table.

### `samples/src/external/_context.spec.md`

Specs under this folder describe flows outside the DPS Dashboard, such as access requests.

They are useful for stakeholder documentation and may not be runtime health-check candidates.

## Slide-based human-written samples

### Slide 006 - Request DPS Dashboard production access - start request

Runtime candidate: `no`  
Sample file: `samples/src/external/access-request/production/p006-request-dps-dashboard-production-access-start-request.human-spec.md`

Request production access for the DPS Dashboard through the access request wizard.

**Spec**

- Open the Service Desk application access request form.
- Continue from the welcome page.
- Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".
- Continue to attributes.
- Start the attributes step so namespaces can be selected.

**Expected visible behavior**

- The request can be reviewed before submission.
- Invalid namespace choices are visible before the request is sent.

### Slide 007 - Request DPS Dashboard production access - namespace and permissions

Runtime candidate: `no`  
Sample file: `samples/src/external/access-request/production/p007-request-dps-dashboard-production-access-namespace-and-permissions.human-spec.md`

Complete the production access request with valid namespace and permission selections.

**Spec**

- Request GLOBAL as the first namespace.
- Add each entity namespace of interest with "+ Namespace".
- Do not select ALL as a namespace.
- Select either read or write permission.
- Fill the reason field.
- Continue to review.
- Review the request.
- Request access when the information is correct.

**Expected visible behavior**

- The request can be reviewed before submission.
- Invalid namespace choices are visible before the request is sent.

### Slide 008 - Request DPS Dashboard staging access - start request

Runtime candidate: `no`  
Sample file: `samples/src/external/access-request/staging/p008-request-dps-dashboard-staging-access-start-request.human-spec.md`

Request staging access for the DPS Dashboard through the access request wizard.

**Spec**

- Open the Service Desk application access request form.
- Continue from the welcome page.
- Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".
- Continue to attributes.
- Start the attributes step so namespaces can be selected.

**Expected visible behavior**

- The request can be reviewed before submission.
- Invalid namespace choices are visible before the request is sent.

### Slide 009 - Request DPS Dashboard staging access - namespace and permissions

Runtime candidate: `no`  
Sample file: `samples/src/external/access-request/staging/p009-request-dps-dashboard-staging-access-namespace-and-permissions.human-spec.md`

Complete the staging access request with the GLOBAL namespace and the required permission.

**Spec**

- Add the namespace GLOBAL for staging access.
- Do not use another namespace for staging access.
- Select either read or write permission.
- Fill the reason field.
- Continue to review.
- Review the request.
- Request access when the information is correct.

**Expected visible behavior**

- The request can be reviewed before submission.
- Invalid namespace choices are visible before the request is sent.

### Slide 012 - Open DPS Dashboard from production Ops Portal

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/access/production/p012-open-dps-dashboard-from-production-ops-portal.human-spec.md`

Open the DPS Dashboard from a selected production Ops Portal.

**Spec**

- Open the Ops Portal for the brand of interest.
- Find the Dynamic Pricing Service Dashboard app card.
- Open the Dynamic Pricing Service Dashboard.
- If access is blocked while connected to VPN, retry without VPN or capture the access-blocked state.

**Expected visible behavior**

- The DPS Dashboard is visible.
- The selected country or Global Entity is visible in the top navigation.

### Slide 013 - Open DPS Dashboard from staging Ops Portal

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/access/staging/p013-open-dps-dashboard-from-staging-ops-portal.human-spec.md`

Open the DPS Dashboard from staging and choose a Global Entity.

**Spec**

- Open the DH Ops Portal.
- Press "Dynamic Pricing Service Dashboard".
- When DPS opens, select the Entity ID from the top-right dropdown.
- For Woowa staging, open the Woowa staging entry.
- Ignore country selection in staging and use the Global entity dropdown.

**Expected visible behavior**

- The DPS Dashboard is visible.
- The selected country or Global Entity is visible in the top navigation.

### Slide 014 - Select country and Global Entity

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/access/entity-selection/p014-select-country-and-global-entity.human-spec.md`

Select the country and Global Entity that will own subsequent DPS configurations.

**Spec**

- Select the country of interest from the Country dropdown menu.
- Select the Global Entity ID from the top-right dropdown menu.
- Confirm that subsequent Price Scheme, Campaign, Automatic Assignment, Experiment, Subscription, and Optimization changes are associated with the selected Global Entity.

**Expected visible behavior**

- The DPS Dashboard is visible.
- The selected country or Global Entity is visible in the top navigation.

### Slide 021 - View DPS comments on listing and configuration pages

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/comments/p021-view-dps-comments-on-listing-and-configuration-pages.human-spec.md`

Verify that comments added to components or assignments are visible in the listing tooltip and configuration page.

**Spec**

- Open the relevant DPS component or assignment record.
- Open a component or assignment that already has a comment.
- Hover or focus the comment indicator on the listing page.
- Open the component or assignment configuration page.
- Review the comment field on the configuration page.

**Expected visible behavior**

- The comment is visible in the place where a user would expect to review it.
- A search for the comment can find the related record when applicable.

### Slide 022 - Add or update comment after saving configuration

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/comments/p022-add-or-update-comment-after-saving-configuration.human-spec.md`

Add a free-text comment from the save prompt after saving a component or assignment.

**Spec**

- Open the relevant DPS component or assignment record.
- Save a component or assignment configuration.
- Wait for the save comment prompt to appear.
- Fill the comment field with a concise reason for the change.
- Save the comment prompt.
- Search for the comment text from DPS search.

**Expected visible behavior**

- The comment is visible in the place where a user would expect to review it.
- A search for the comment can find the related record when applicable.

### Slide 032 - Upload HungerStation basket-value co-funding CSV

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/validate/co-funding/hungerstation/p032-upload-hungerstation-basket-value-co-funding-csv.human-spec.md`

Upload a basket-value co-funding CSV from the Validate tab.

**Spec**

- Open Validate.
- Open the Co-Funding area.
- Open the Validate tab.
- Open the Co-Funding menu.
- Download the template CSV.
- Fill the CSV fields and save the file.
- Choose the saved CSV file.
- Upload the CSV file when the file is complete and loaded properly.

**Expected visible behavior**

- The CSV workflow exposes the expected upload state.
- The user receives visible feedback when the upload can continue or is blocked.

### Slide 040 - Open create component flow

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/p040-open-create-component-flow.human-spec.md`

Open the create-new-component form for a selected component type.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose the component type of interest.
- Create a new component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 043 - Create distance-based Delivery Fee component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/delivery-fee/p043-create-distance-based-delivery-fee-component.human-spec.md`

Create a distance-based Delivery Fee component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Delivery Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance.
- Fill Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold.
- Press "Add More Intervals" if additional Drive Distance/ Drive Time thresholds are needed.
- Press Remove to take off unwanted thresholds.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 044 - Create flat Delivery Fee component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/delivery-fee/p044-create-flat-delivery-fee-component.human-spec.md`

Create a flat Delivery Fee component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Delivery Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Check "Flat Delivery Fee".
- Fill "Delivery Fee" with a value.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 048 - Select Minimum Order Value type

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/minimum-order-value/p048-select-minimum-order-value-type.human-spec.md`

Choose the Minimum Order Value type before configuring the component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Minimum Order Value.
- Create a new component.
- Open the Minimum Order Value component create form.
- Open the MOV Type selector.
- Choose one MOV type: Drive Distance Dependent, Drive Time Dependent, Fleet Delay Dependent, or Flat MOV.
- Confirm that the form displays the fields for the selected MOV type.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 049 - Create flat MOV component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/minimum-order-value/p049-create-flat-mov-component.human-spec.md`

Create a flat Minimum Order Value component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Minimum Order Value.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Fill a Minimum Order Value.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 050 - Create drive distance or drive time MOV component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/minimum-order-value/p050-create-drive-distance-or-drive-time-mov-component.human-spec.md`

Create a distance- or time-dependent Minimum Order Value component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Minimum Order Value.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Activate Fleet Delay to setup a MOV adjustment per Distance/Time Segment based on a Fleet Delay time.
- Fill Drive Time/Distance thresholds with the Minimum Order Value corresponding to said threshold.
- Press "Add Drive Distance/Time Interval" if additional Drive Time/Drive Distance thresholds are needed.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 051 - Create fleet delay MOV component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/minimum-order-value/p051-create-fleet-delay-mov-component.human-spec.md`

Create a fleet-delay-dependent Minimum Order Value component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Minimum Order Value.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Fill a Flat Minimum Order Value.
- Fill Fleet Delay thresholds with the Minimum Order Value corresponding to said threshold.
- Press "Add Fleet Delay Intervals" if additional Fleet Delay thresholds are needed.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 052 - Configure flat Small Basket Fee

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/minimum-order-value/small-basket-fee/p052-configure-flat-small-basket-fee.human-spec.md`

Configure a flat Small Basket Fee on a Minimum Order Value component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose the component type of interest.
- Create a new component.
- Turn on "Small Order Fee".
- Set a Hard MOV (lowest allowed basket value) and a Soft Small Basket Fee Cap (maximum value that can be added to reach the MOV).

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 053 - Configure distance-based Small Basket Fee

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/minimum-order-value/small-basket-fee/p053-configure-distance-based-small-basket-fee.human-spec.md`

Configure a distance-based Small Basket Fee on a Minimum Order Value component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose the component type of interest.
- Create a new component.
- Turn on "Distance Based SBF".
- Set a: - Soft MOV: basket value to reach for allowing an order - Hard MOV: lowest allowed basket value - Small Basket Fee Cap: maximum value that can be added to reach the MOV.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 057 - Create percentage Fleet Delay Fee - basic fields

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/fleet-delay-fee/p057-create-percentage-fleet-delay-fee-basic-fields.human-spec.md`

Start a percentage Fleet Delay Fee component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Fleet Delay Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Select Percentage for the type.
- (optional) Input range(s) for Surcharge and/or Discount. These will make sure that the total Surcharge or Discount will remain within this range no matter the percentage applied.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 058 - Create percentage Fleet Delay Fee - thresholds

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/fleet-delay-fee/p058-create-percentage-fleet-delay-fee-thresholds.human-spec.md`

Configure distance/time and fleet-delay thresholds for a percentage Fleet Delay Fee.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Fleet Delay Fee.
- Create a new component.
- (optional) Import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful when creating similar component setup.
- Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest.
- Set Drive Distance range and Add More Intervals if needed.
- Set Fleet Delay Thresholds and Add More Intervals if needed.
- Set Delivery Fee Surcharge/Discount Percentage value for each Minute or Kilometer range(s).
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 059 - Create absolute Fleet Delay Fee

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/fleet-delay-fee/p059-create-absolute-fleet-delay-fee.human-spec.md`

Create an absolute Fleet Delay Fee component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Fleet Delay Fee.
- Create a new component.
- Fleet Delay Fee Absolute Type.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 063 - Create Basket Value delivery deal component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/basket-value/p063-create-basket-value-delivery-deal-component.human-spec.md`

Create a Basket Value based delivery deal component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Basket Value.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Define Basket Value ranges and associate each range to a Delivery Fee Surcharge/Discount.
- Add More Values if more range(s) is (are) needed.
- Remove to drop a range and its associated Surchage/Discount.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 066 - Create absolute Service Fee component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/service-fee/p066-create-absolute-service-fee-component.human-spec.md`

Create an absolute Service Fee component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Service Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Select Absolute for the type.
- Fill "Service Fee" with the desired value.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 067 - Create percentage Service Fee component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/service-fee/p067-create-percentage-service-fee-component.human-spec.md`

Create a percentage Service Fee component with optional min and max caps.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Service Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Select Percentage for the type.
- Fill "Service Fee" with the desired basket-value percentage.
- (optional) Set the Minimum and Maximum values for the Service Fee.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 070 - Create Priority Fee component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/priority-fee/p070-create-priority-fee-component.human-spec.md`

Create a Priority Fee component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Priority Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Set the desired Priority Fee as a percentage of DBDF + Fleet Delay.
- (optional) Set Minimum and Maximum Priority Fee values.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 073 - Create Saver Fee component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/saver-fee/p073-create-saver-fee-component.human-spec.md`

Create a Saver Fee component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Saver Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Set the desired Saver Fee calculated as a percentage of Distance Based Delivery Fee.
- (optional) Set Minimum and Maximum Saver Fee values.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 076 - Create Bad Weather Surcharge component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/bad-weather-surcharge/p076-create-bad-weather-surcharge-component.human-spec.md`

Create a Bad Weather Surcharge component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Bad Weather Surcharge.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Set Surcharge values according to the weather condition and severity.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 079 - Create Long Distance Fee component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/long-distance-fee/p079-create-long-distance-fee-component.human-spec.md`

Create a Long Distance Fee component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Long Distance Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance.
- Fill Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold.
- Fill Fee for the desired Drive Distance or Drive Time tier.
- Press "Add More Intervals" if additional Drive Distance/ Drive Time thresholds are needed.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 082 - Create Payment Method Fee component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/payment-method-fee/p082-create-payment-method-fee-component.human-spec.md`

Create a Payment Method Fee component for Cash on Delivery.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Payment Method Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Set fee in absolute value for payment method 'Cash on Delivery'.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 085 - Create absolute Logistics Fee component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/logistics-fee/p085-create-absolute-logistics-fee-component.human-spec.md`

Create an absolute Logistics Fee component.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Logistics Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Select Absolute for the type.
- Fill "Logistics Fee" with the desired value.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 086 - Create percentage Logistics Fee component

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/price-schemes/components/logistics-fee/p086-create-percentage-logistics-fee-component.human-spec.md`

Create a percentage Logistics Fee component with optional min and max caps.

**Spec**

- Open Price Schemes.
- Open Components.
- Choose Logistics Fee.
- Create a new component.
- Fill "Base Component Name" with a unique, meaningful value.
- Select Percentage for the type.
- Fill "Logistics Fee" with the desired basket-value percentage.
- (optional) Set the Minimum and Maximum values for the Logistics Fee.
- Save the component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 088 - Open component requirements matrix for scheme assignments

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-requirements/p088-open-component-requirements-matrix-for-scheme-assignments.human-spec.md`

Open the matrix that explains which components are required by each scheme assignment.

**Spec**

- In DPS select settings on top left corner that is before the global entity id.
- This provides a clear overview of the requirements of each component (columns) within all scheme assignments (rows). It's a helpful reference when creating or reviewing scheme assignments.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 091 - Open create Automatic Assignment flow

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/automatic-assignment/p091-open-create-automatic-assignment-flow.human-spec.md`

Open the create-new Automatic Assignment form.

**Spec**

- Open Automatic Assignments.
- Create or edit an Automatic Assignment.
- Automatic Assignments.
- Create New Assignment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 092 - Configure Automatic Assignment basics

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/automatic-assignment/p092-configure-automatic-assignment-basics.human-spec.md`

Configure the basic fields, target metric, vendor filters, and components for an Automatic Assignment.

**Spec**

- Open Automatic Assignments.
- Create or edit an Automatic Assignment.
- Fill "Assignment Name" with a unique, meaningful value.
- (optional) Set a Priority to the ASA.
- (optional) Select a Target Metric and set a Target value or metric to the ASA.
- Add a filter to select the vendor(s) to be associated with the ASA.
- Select components to be associated with the filtered vendor(s).

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 093 - Add Automatic Assignment condition parameters

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/automatic-assignment/p093-add-automatic-assignment-condition-parameters.human-spec.md`

Add location and time-based condition parameters to an Automatic Assignment.

**Spec**

- Open Automatic Assignments.
- Create or edit an Automatic Assignment.
- (optional) Add Condition if ASA requires a configuration conditioned by location and/or time.
- (if condition is active) In the 'Priority' tab, select a component to associate with the condition(s).
- (if condition is active) Add Parameter to add Customer Location and/or Time Recurrence condition(s) Warning:It is possible to add multiple Time Recurrence parameters for detailed time-related configurations.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 094 - Configure Automatic Assignment HVA, location, and daily recurrence

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/automatic-assignment/p094-configure-automatic-assignment-hva-location-and-daily-recurrence.human-spec.md`

Configure HVA, customer location, and daily time recurrence for an Automatic Assignment.

**Spec**

- Open Automatic Assignments.
- Create or edit an Automatic Assignment.
- When conditions are active, select a High Value Action if required.
- When customer location is active, select a location in the Customer Location tab.
- When time recurrence is active, select Repeat Daily.
- Set the daily Start Time and End Time.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 095 - Configure Automatic Assignment weekly recurrence

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/automatic-assignment/p095-configure-automatic-assignment-weekly-recurrence.human-spec.md`

Configure weekly recurrence for an Automatic Assignment.

**Spec**

- Open Automatic Assignments.
- Create or edit an Automatic Assignment.
- When time recurrence is active, select Repeat Weekly.
- Toggle All Day on for full-day configuration, or off for time-of-day adjustments.
- If All Day is off, set Start Time and End Time.
- Select the days of the week in Repeat on.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 096 - Save Automatic Assignment and order priorities

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/automatic-assignment/p096-save-automatic-assignment-and-order-priorities.human-spec.md`

Save an Automatic Assignment and adjust condition priority order.

**Spec**

- Open Automatic Assignments.
- Create or edit an Automatic Assignment.
- If necessary, create another priority with Add Condition.
- Drag priorities into the desired order.
- Verify that priorities at the top take precedence.
- Save the automatic assignment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 097 - Open ASA priority editor

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/automatic-assignment/priority/p097-open-asa-priority-editor.human-spec.md`

Open the priority editor for Automatic Assignments.

**Spec**

- Open Automatic Assignments.
- Create or edit an Automatic Assignment.
- Press "Edit Priority".

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 098 - Reorder ASA priority

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/automatic-assignment/priority/p098-reorder-asa-priority.human-spec.md`

Reorder Automatic Assignment priority and save the changes.

**Spec**

- Open Automatic Assignments.
- Create or edit an Automatic Assignment.
- Drag an Automatic Assignment to the desired priority rank.
- Save the priority changes.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 101 - Open create Component Override flow

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/p101-open-create-component-override-flow.human-spec.md`

Open the create-new Component Override form.

**Spec**

- Open Component Overrides.
- Create or edit a the component Override.
- Open Automatic Assignments.
- Select the component type to override.
- Create a new override.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 102 - Open Component Override priority editor

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/priority/p102-open-component-override-priority-editor.human-spec.md`

Open the priority editor for component overrides.

**Spec**

- Open Component Overrides.
- Create or edit a the component Override.
- Select a component override.
- Press "Edit Priority".

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 103 - Reorder Component Override priority

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/priority/p103-reorder-component-override-priority.human-spec.md`

Reorder Component Override priority and save the changes.

**Spec**

- Open Component Overrides.
- Create or edit a the component Override.
- Drag a component override to the desired priority rank.
- Save the priority changes.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 105 - Create Service Fee Override rule

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/service-fee/p105-create-service-fee-override-rule.human-spec.md`

Create a Service Fee Override rule.

**Spec**

- Open Component Overrides.
- Create or edit a Service Fee Override.
- Fill "Service Fee Override Rule Name" with a unique, meaningful value.
- (optional) Set a Priority to the Override.
- Add a filter to select the vendor(s) to be associated with the Override.
- Save the Service Fee Override.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 107 - Create Priority Fee Override rule

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/priority-fee/p107-create-priority-fee-override-rule.human-spec.md`

Create a Priority Fee Override rule.

**Spec**

- Open Component Overrides.
- Create or edit a Priority Fee Override.
- Fill "Priority Fee Override Rule Name" with a unique, meaningful value.
- (optional) Set a Priority to the Override.
- Add a filter to select the vendor(s) to be associated with the Override.
- Save the Priority Fee Override.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 109 - Create Saver Fee Override rule

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/saver-fee/p109-create-saver-fee-override-rule.human-spec.md`

Create a Saver Fee Override rule.

**Spec**

- Open Component Overrides.
- Create or edit a Saver Fee Override.
- Fill "Saver Fee Override Rule Name" with a unique, meaningful value.
- (optional) Set a Priority to the Override.
- Add a filter to select the vendor(s) to be associated with the Override.
- Save the Saver Fee Override.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 111 - Create Fleet Delay Override rule

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/fleet-delay/p111-create-fleet-delay-override-rule.human-spec.md`

Create a Fleet Delay Override rule.

**Spec**

- Open Component Overrides.
- Create or edit a Fleet Delay Fee Override.
- Fill "Fleet Delay Override Rule Name" with a unique, meaningful value.
- (optional) Set a Priority to the Override.
- Add a filter to select the vendor(s) to be associated with the Override.
- Save the Fleet Delay Override.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 113 - Create Minimum Order Value Override rule

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/minimum-order-value/p113-create-minimum-order-value-override-rule.human-spec.md`

Create a Minimum Order Value Override rule.

**Spec**

- Open Component Overrides.
- Create or edit a Minimum Order Value Override.
- Fill "Minimum Order Value Override Rule Name" with a unique, meaningful value.
- (optional) Set a Priority to the Override.
- Add a filter to select the vendor(s) to be associated with the Override.
- Save the Minimum Order Value Override.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 115 - Create Bad Weather Surcharge Override rule

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/bad-weather-surcharge/p115-create-bad-weather-surcharge-override-rule.human-spec.md`

Create a Bad Weather Surcharge Override rule.

**Spec**

- Open Component Overrides.
- Create or edit a Bad Weather Surcharge Override.
- Fill "Bad Weather Surcharge Override Rule Name" with a unique, meaningful value.
- (optional) Set a Priority to the Override.
- Add a filter to select the vendor(s) to be associated with the Override.
- Save the Bad Weather Surcharge Override.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 117 - Create Payment Method Fee Override rule

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/payment-method-fee/p117-create-payment-method-fee-override-rule.human-spec.md`

Create a Payment Method Fee Override rule.

**Spec**

- Open Component Overrides.
- Create or edit a Payment Method Fee Override.
- Fill "Payment Method Fee Override Rule Name" with a unique, meaningful value.
- (optional) Set a Priority to the Override.
- Add a filter to select the vendor(s) to be associated with the Override.
- Save the Payment Method Fee Override.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 119 - Create Logistics Fee Override rule

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/component-overrides/logistics-fee/p119-create-logistics-fee-override-rule.human-spec.md`

Create a Logistics Fee Override rule.

**Spec**

- Open Component Overrides.
- Create or edit a Logistics Fee Override.
- Fill "Logistics Fee Override Rule Name" with a unique, meaningful value.
- (optional) Set a Priority to the Override.
- Add a filter to select the vendor(s) to be associated with the Override.
- (optional) Add Condition for customer according to your needs.
- Save the Logistics Fee Override.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 122 - Open create Subscription Rule flow

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/subscriptions/p122-open-create-subscription-rule-flow.human-spec.md`

Open the create-new Subscription Rule form.

**Spec**

- Open Subscriptions.
- Create or edit a Subscription Rule.
- Create a Subscription Rule.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 123 - Open Subscription priority editor

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/subscriptions/priority/p123-open-subscription-priority-editor.human-spec.md`

Open the priority editor for subscription rules.

**Spec**

- Open Subscriptions.
- Create or edit a Subscription Rule.
- Press "Edit Priority".

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 124 - Reorder Subscription priority

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/subscriptions/priority/p124-reorder-subscription-priority.human-spec.md`

Reorder subscription rules and save the changes.

**Spec**

- Open Subscriptions.
- Create or edit a Subscription Rule.
- Drag a subscription rule to the desired priority rank.
- Save the priority changes.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 125 - Subscriptions (1/6)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/subscriptions/configuration/p125-subscriptions-1-6.human-spec.md`

Configure and save a Subscription Rule.

**Spec**

- Open Subscriptions.
- Create or edit a Subscription Rule.
- Fill "Subscription Rule Name" with a unique, meaningful value.
- (optional) Set a Priority to the Subscription.
- Add a filter to select the vendor(s) to be associated with the Subscription.
- (optional) Adjust the Co-funding cursor to define the benefit's funding share.
- Select component(s) to be associated with the filtered vendor(s).

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 126 - Subscriptions (2/6)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/subscriptions/configuration/p126-subscriptions-2-6.human-spec.md`

Configure and save a Subscription Rule.

**Spec**

- Open Subscriptions.
- Create or edit a Subscription Rule.
- (optional) Add Condition if the Subscription requires a configuration conditioned by location, time, and/or HVA.
- (if condition is active) In the 'Priority' tab, select a Component to associate with the condition(s).
- (if condition is active) Add Parameter to add Customer Location, Time Recurrence, and/or HVA condition(s) Warning:It is possible to add multiple Time Recurrence parameters for detailed time-related configurations.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 127 - Subscriptions (3/6)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/subscriptions/configuration/p127-subscriptions-3-6.human-spec.md`

Configure and save a Subscription Rule.

**Spec**

- Open Subscriptions.
- Create or edit a Subscription Rule.
- When customer location is active, select a location in the Customer Location tab.
- When time recurrence is active, select Repeat Daily.
- Fill "Start Time" and "End Time" for the daily configuration.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 128 - Subscriptions (4/6)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/subscriptions/configuration/p128-subscriptions-4-6.human-spec.md`

Configure and save a Subscription Rule.

**Spec**

- Open Subscriptions.
- Create or edit a Subscription Rule.
- When time recurrence is active, select Repeat Weekly.
- Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
- If All Day is off, set Start Time and End Time.
- Select the days of the week in Repeat on.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 129 - Subscriptions (5/6)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/subscriptions/configuration/p129-subscriptions-5-6.human-spec.md`

Configure and save a Subscription Rule.

**Spec**

- Open Subscriptions.
- Create or edit a Subscription Rule.
- When HVA condition is active, select the subject to which the HVA condition applies.
- Set whether Number of Orders is less than should be checked.
- Fill the Number of Orders threshold when checked.
- Set whether Days since first order is less than should be checked.
- Fill the Days since first order threshold when checked.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 130 - Subscriptions (6/6)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/subscriptions/configuration/p130-subscriptions-6-6.human-spec.md`

Configure and save a Subscription Rule.

**Spec**

- Open Subscriptions.
- Create or edit a Subscription Rule.
- Create another priority with Add Condition if needed.
- Drag priorities into the desired order.
- Confirm that higher priorities appear above lower priorities.
- Save the subscription rule.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 133 - Open create Campaign flow

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/campaigns/p133-open-create-campaign-flow.human-spec.md`

Open the create-new Campaign form.

**Spec**

- Open Campaigns.
- Create or edit a Campaign.
- Create a new campaign.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 134 - Open Campaign priority editor

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/campaigns/priority/p134-open-campaign-priority-editor.human-spec.md`

Open the priority editor for campaigns.

**Spec**

- Open Campaigns.
- Create or edit a Campaign.
- Press "Edit Priority".

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 135 - Reorder Campaign priority

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/campaigns/priority/p135-reorder-campaign-priority.human-spec.md`

Reorder campaigns and save the changes.

**Spec**

- Open Campaigns.
- Create or edit a Campaign.
- Drag a campaign to the desired priority rank.
- Save the priority changes.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 136 - Campaigns (1/7)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/campaigns/configuration/p136-campaigns-1-7.human-spec.md`

Configure and save a Campaign.

**Spec**

- Open Campaigns.
- Create or edit a Campaign.
- When the configuration is ready, turn on "Activate Campaign".
- Fill "Campaign Name" with a unique, meaningful value.
- (optional) Set a Priority to the Campaign.
- Fill "Start Date" and "End Date" for the campaign duration.
- (optional) Add Parameter if the campaign is based on HVA, Customer Location and/or Time Recurrence.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 137 - Campaigns (2/7)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/campaigns/configuration/p137-campaigns-2-7.human-spec.md`

Configure and save a Campaign.

**Spec**

- Open Campaigns.
- Create or edit a Campaign.
- (if condition is active) Select a Location in the Customer Location tab if the Parameter is active.
- (if condition is active) Select Repeat Daily for configuring Time Recurrence that happens on a constant daily basis.
- (if condition is active) Set a Start Time and a End Time for the Daily configuration.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 138 - Campaigns (3/7)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/campaigns/configuration/p138-campaigns-3-7.human-spec.md`

Configure and save a Campaign.

**Spec**

- Open Campaigns.
- Create or edit a Campaign.
- When time recurrence is active, select Repeat Weekly.
- Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
- If All Day is off, set Start Time and End Time.
- Select the days of the week in Repeat on.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 139 - Campaigns (4/7)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/campaigns/configuration/p139-campaigns-4-7.human-spec.md`

Configure and save a Campaign.

**Spec**

- Open Campaigns.
- Create or edit a Campaign.
- When HVA condition is active, select the subject to which the HVA condition applies.
- Set whether Number of Orders is less than should be checked.
- Fill the Number of Orders threshold when checked.
- Set whether Days since first order is less than should be checked.
- Fill the Days since first order threshold when checked.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 140 - Campaigns (5/7)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/campaigns/configuration/p140-campaigns-5-7.human-spec.md`

Configure and save a Campaign.

**Spec**

- Open Campaigns.
- Create or edit a Campaign.
- Add a filter to select vendors associated with the campaign.
- Fill values according to the selected filter type.
- Optionally adjust the co-funding cursor to define the benefit funding share.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 141 - Campaigns (6/7)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/campaigns/configuration/p141-campaigns-6-7.human-spec.md`

Configure and save a Campaign.

**Spec**

- Open Campaigns.
- Create or edit a Campaign.
- Select Delivery Fee, Minimum Order Value, or Basket Value Fee components to act as override components for the campaign duration.
- Save the campaign.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 142 - Configure Campaign customer attributes condition

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/campaigns/configuration/p142-configure-campaign-customer-attributes-condition.human-spec.md`

Configure and save a Campaign.

**Spec**

- Open Campaigns.
- Create or edit a Campaign.
- Under Conditions, add the Customer Attributes parameter.
- Select one or more attributes.
- Select Range or Exact.
- Fill From and To values, or fill the exact value.
- Select values to target.
- Check Include Null Values if users with no attribute value should be included.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 152 - Import ASA as Experiment target groups

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/import-asa/p152-import-asa-as-experiment-target-groups.human-spec.md`

Import an Automatic Assignment as experiment target groups.

**Spec**

- Open Experiments.
- Create or edit a Automatic Assignment.
- Choose an Automatic Assignment.
- Press "Import As".
- Select Automatic Assignment Target Groups.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 153 - Import ASA for Price Elasticity test

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/import-asa/p153-import-asa-for-price-elasticity-test.human-spec.md`

Import an Automatic Assignment to populate target groups and variant delivery-fee values for a price elasticity test.

**Spec**

- Open Experiments.
- Create or edit a Automatic Assignment.
- Choose an Automatic Assignment.
- Press "Import As".
- Select ASA for Price Elasticity Test.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 154 - Experiment: Import Automatic Assignment for Price Elasticity test (2/3)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/import-asa/price-elasticity/p154-experiment-import-automatic-assignment-for-price-elasticity-test-2-3.human-spec.md`

Complete ASA import settings for a price elasticity test.

**Spec**

- Open Experiments.
- Create or edit a Automatic Assignment.
- Set up the percentage for each Variant as a ratio of Control.
- Press Continue To Rounding Logic.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 155 - Configure Price Elasticity rounding logic

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/import-asa/price-elasticity/p155-configure-price-elasticity-rounding-logic.human-spec.md`

Complete ASA import settings for a price elasticity test.

**Spec**

- Open Experiments.
- Create or edit a Experiment.
- Select Round Logic Rule to be applied on Variants based on the percentage defined in the previous steps.
- Set Minimum and Maximum: result values located out of the set scope, will round to the closest Minimum or Maximum.
- Select the Rounding Resolution: the result value will be rounded towards the set Rounding Resolution.
- Set Post-Rounding Reduction: a value applied as a subtraction to the result value.
- Press Import Variations once setup is complete.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 156 - Toggle unequal traffic split

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/traffic-split/p156-toggle-unequal-traffic-split.human-spec.md`

Enable or disable unequal traffic split for an experiment.

**Spec**

- Open Experiments.
- Create or edit a Experiment.
- Open the experiment configuration.
- Toggle unequal traffic split on or off according to the experiment risk profile.
- Confirm that participant share controls reflect the selected split mode.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 159 - Open create Standard Experiment flow

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/standard/p159-open-create-standard-experiment-flow.human-spec.md`

Open the create-new Standard Experiment form.

**Spec**

- Open Experiments.
- Create or edit a Standard Experiment.
- Choose Standard Experiments.
- Create a new experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 160 - Standard Experiments (1/8)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/standard/configuration/p160-standard-experiments-1-8.human-spec.md`

Configure and save a Standard Experiment.

**Spec**

- Open Experiments.
- Create or edit a Standard Experiment.
- When the configuration is ready, turn on "Activate Experiment".
- Fill "Experiment Name" with a unique, meaningful value.
- Define an Experiment Hypothesis.
- Select an Experiment Objective.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 161 - Standard Experiments (2/8)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/standard/configuration/p161-standard-experiments-2-8.human-spec.md`

Configure and save a Standard Experiment.

**Spec**

- Open Experiments.
- Create or edit a Standard Experiment.
- Select AB Test.
- Select Zones for the experiment.
- (optional) Select Parent Verticals for the experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 162 - Standard Experiments (3/8)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/standard/configuration/p162-standard-experiments-3-8.human-spec.md`

Configure and save a Standard Experiment.

**Spec**

- Open Experiments.
- Create or edit a Standard Experiment.
- Fill "Number of Variations" for the experiment.
- Fill "Total Participant Share".
- Optionally select an ASA to import configuration from.
- Press "Import" after selecting an ASA.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 163 - Standard Experiments (4/8)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/standard/configuration/p163-standard-experiments-4-8.human-spec.md`

Configure and save a Standard Experiment.

**Spec**

- Open Experiments.
- Create or edit a Standard Experiment.
- Add a filter for vendors.
- Fill values according to the selected filter type.
- Optionally add a parameter for Customer Location or Time Recurrence.
- If Customer Location is active, select customer locations.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 164 - Standard Experiments (5/8)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/standard/configuration/p164-standard-experiments-5-8.human-spec.md`

Configure and save a Standard Experiment.

**Spec**

- Open Experiments.
- Create or edit a Standard Experiment.
- When time recurrence is active, select Repeat Daily.
- Fill "Start Time" and "End Time" for the daily configuration.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 165 - Standard Experiments (6/8)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/standard/configuration/p165-standard-experiments-6-8.human-spec.md`

Configure and save a Standard Experiment.

**Spec**

- Open Experiments.
- Create or edit a Standard Experiment.
- When time recurrence is active, select Repeat Weekly.
- Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
- If All Day is off, set Start Time and End Time.
- Select the days of the week in Repeat on.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 166 - Standard Experiments (7/8)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/standard/configuration/p166-standard-experiments-7-8.human-spec.md`

Configure and save a Standard Experiment.

**Spec**

- Open Experiments.
- Create or edit a Standard Experiment.
- Add a Component Type for the experiment.
- Select a component for Control.
- Select components for each Variation for every added component type.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 167 - Standard Experiments (8/8)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/standard/configuration/p167-standard-experiments-8-8.human-spec.md`

Configure and save a Standard Experiment.

**Spec**

- Open Experiments.
- Create or edit a Standard Experiment.
- Add another Target Group if needed.
- Save the experiment.
- To stop an experiment later, toggle Activate Experiment off and save the experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 171 - Open create Incentive Experiment flow

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/p171-open-create-incentive-experiment-flow.human-spec.md`

Open the create-new Incentive Experiment form.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- Choose Incentive Experiments.
- Create a new experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 172 - Incentive Experiments (1/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/configuration/p172-incentive-experiments-1-10.human-spec.md`

Configure and save an Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- When the configuration is ready, turn on "Activate Experiment".
- Fill "Experiment Name" with a unique, meaningful value.
- Define an Experiment Hypothesis.
- Select an Experiment Objective.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 173 - Incentive Experiments (2/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/configuration/p173-incentive-experiments-2-10.human-spec.md`

Configure and save an Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- Select AB Test.
- Select Zones for the experiment.
- (optional) Select Parent Verticals for the experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 174 - Incentive Experiments (3/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/configuration/p174-incentive-experiments-3-10.human-spec.md`

Configure and save an Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- Fill "Number of Variations" for the experiment.
- Fill "Total Participant Share".
- Check Is Incentive for Control or Variant records that should return strikethrough incentive prices.
- Ensure at least one variant is marked as incentive.
- Optionally select an ASA to import configuration from.
- Press "Import" after selecting an ASA.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 175 - Incentive Experiments (4/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/configuration/p175-incentive-experiments-4-10.human-spec.md`

Configure and save an Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- Add a filter for vendors.
- Fill values according to the selected filter type.
- Optionally add a parameter for HVA, Customer Location, or Time Recurrence.
- If Customer Location is active, select customer locations.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 176 - Incentive Experiments (5/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/configuration/p176-incentive-experiments-5-10.human-spec.md`

Configure and save an Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- When time recurrence is active, select Repeat Daily.
- Fill "Start Time" and "End Time" for the daily configuration.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 177 - Incentive Experiments (6/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/configuration/p177-incentive-experiments-6-10.human-spec.md`

Configure and save an Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- When time recurrence is active, select Repeat Weekly.
- Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
- If All Day is off, set Start Time and End Time.
- Select the days of the week in Repeat on.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 178 - Incentive Experiments (7/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/configuration/p178-incentive-experiments-7-10.human-spec.md`

Configure and save an Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- Add a Component Type for the experiment.
- Select a component for Control.
- Select components for each Variation for every added component type.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 179 - Incentive Experiments (8/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/configuration/p179-incentive-experiments-8-10.human-spec.md`

Configure and save an Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- When HVA condition is active, select the subject to which the HVA condition applies.
- Set whether Number of Orders is less than should be checked.
- Fill the Number of Orders threshold when checked.
- Set whether Days since first order is less than should be checked.
- Fill the Days since first order threshold when checked.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 180 - Incentive Experiments (9/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/configuration/p180-incentive-experiments-9-10.human-spec.md`

Configure and save an Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- Add another Target Group if needed.
- Save the experiment.
- To stop an experiment later, toggle Activate Experiment off and save the experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 181 - Configure Incentive Experiment customer attributes condition

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/incentive/configuration/p181-configure-incentive-experiment-customer-attributes-condition.human-spec.md`

Configure and save an Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Incentive Experiment.
- Under Conditions, add the Customer Attributes parameter.
- Select one or more attributes.
- Select Range or Exact.
- Fill From and To values, or fill the exact value.
- Select values to target.
- Check Include Null Values if users with no attribute value should be included.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 184 - Open create Subscriber Experiment flow

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/p184-open-create-subscriber-experiment-flow.human-spec.md`

Open the create-new Subscriber Experiment form.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- Choose Subscriber Experiments.
- Create a new experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 185 - Subscriber Experiments (1/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/configuration/p185-subscriber-experiments-1-10.human-spec.md`

Configure and save a Subscriber Experiment.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- When the configuration is ready, turn on "Activate Experiment".
- Fill "Experiment Name" with a unique, meaningful value.
- Define an Experiment Hypothesis.
- Select an Experiment Objective.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 186 - Subscriber Experiments (2/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/configuration/p186-subscriber-experiments-2-10.human-spec.md`

Configure and save a Subscriber Experiment.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- Select Zones for the experiment.
- (optional) Select Parent Verticals for the experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 187 - Subscriber Experiments (3/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/configuration/p187-subscriber-experiments-3-10.human-spec.md`

Configure and save a Subscriber Experiment.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- Fill "Number of Variations" for the experiment.
- Fill "Total Participant Share".
- Toggle Unequal Variant Split according to need.
- Optionally select an ASA to import configuration from or an ASA for Price Elasticity test.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 188 - Subscriber Experiments (4/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/configuration/p188-subscriber-experiments-4-10.human-spec.md`

Configure and save a Subscriber Experiment.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- Add a filter for vendors.
- Fill values according to the selected filter type.
- Optionally add a parameter for HVA, Customer Location, or Time Recurrence.
- If Customer Location is active, select customer locations.
- Select Co-Funding Mode: Uniform Across Variants or Inherit Vendor Level Co-Funding.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 189 - Subscriber Experiments (5/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/configuration/p189-subscriber-experiments-5-10.human-spec.md`

Configure and save a Subscriber Experiment.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- When time recurrence is active, select Repeat Daily.
- Fill "Start Time" and "End Time" for the daily configuration.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 190 - Subscriber Experiments (6/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/configuration/p190-subscriber-experiments-6-10.human-spec.md`

Configure and save a Subscriber Experiment.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- When time recurrence is active, select Repeat Weekly.
- Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
- If All Day is off, set Start Time and End Time.
- Select the days of the week in Repeat on.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 191 - Subscriber Experiments (7/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/configuration/p191-subscriber-experiments-7-10.human-spec.md`

Configure and save a Subscriber Experiment.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- Add a Component Type for the experiment.
- Select a component for Control.
- Select components for each Variation for every added component type.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 192 - Subscriber Experiments (8/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/configuration/p192-subscriber-experiments-8-10.human-spec.md`

Configure and save a Subscriber Experiment.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- When HVA condition is active, select the subject to which the HVA condition applies.
- Set whether Number of Orders is less than should be checked.
- Fill the Number of Orders threshold when checked.
- Set whether Days since first order is less than should be checked.
- Fill the Days since first order threshold when checked.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 193 - Subscriber Experiments (9/10)

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/configuration/p193-subscriber-experiments-9-10.human-spec.md`

Configure and save a Subscriber Experiment.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- Add another Target Group if needed.
- Save the experiment, save the experiment as draft, or cancel changes.
- To stop an experiment later, toggle Activate Experiment off and save the experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 194 - Configure Subscriber Experiment customer attributes condition

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/subscriber/configuration/p194-configure-subscriber-experiment-customer-attributes-condition.human-spec.md`

Configure and save a Subscriber Experiment.

**Spec**

- Open Experiments.
- Create or edit a Subscriber Experiment.
- Under Conditions, add the Customer Attributes parameter.
- Select one or more attributes.
- Select Range or Exact.
- Fill From and To values, or fill the exact value.
- Select values to target.
- Check Include Null Values if users with no attribute value should be included.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 197 - Open create Switchback test flow

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/switchback/p197-open-create-switchback-test-flow.human-spec.md`

Open the experiment form used to create a Switchback test.

**Spec**

- Open Experiments.
- Create or edit a Switchback Experiment.
- Choose Standard Experiments or Incentive Experiments.
- Create a new experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 198 - Enable Switchback test

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/switchback/p198-enable-switchback-test.human-spec.md`

Enable Switchback Test in a Standard or Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Switchback Experiment.
- Open a Standard or Incentive Experiment configuration.
- Activate Switchback Test.
- Confirm that Parent Vertical is not selectable for the Switchback test.
- Confirm that the test requires 100% of the population for each variant.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 201 - Open create Multi-Armed Bandit test flow

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/multi-armed-bandit/p201-open-create-multi-armed-bandit-test-flow.human-spec.md`

Open the experiment form used to create a Multi-Armed Bandit test.

**Spec**

- Open Experiments.
- Create or edit a Multi-Armed Bandit Experiment.
- Choose Standard Experiments or Incentive Experiments.
- Create a new experiment.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 202 - Enable Multi-Armed Bandit test

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/multi-armed-bandit/p202-enable-multi-armed-bandit-test.human-spec.md`

Enable Multi-Armed Bandit mode in a Standard or Incentive Experiment.

**Spec**

- Open Experiments.
- Create or edit a Multi-Armed Bandit Experiment.
- Open a Standard or Incentive Experiment configuration.
- Select an Experiment Objective.
- Enable Multi-Armed Bandit.
- Confirm that variant share behavior is driven by the selected objective.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 206 - Leave component fields empty for Partial Experiment

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/assignments/experiments/partial/p206-leave-component-fields-empty-for-partial-experiment.human-spec.md`

Configure a Partial Experiment by leaving selected component fields empty.

**Spec**

- Open Experiments.
- Create or edit a Experiment.
- Open an experiment target group with component fields.
- Leave the desired component fields empty.
- Confirm that undefined components will be filled from a lower assignment layer.
- Use a zero-value component if the intention is to explicitly exclude a component.

**Expected visible behavior**

- Saving leads to a visible confirmation, comment prompt, or validation message.
- The created or updated record can be found again from the relevant listing table.

### Slide 219 - Filter Vendors in Validate tab

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/validate/vendors/p219-filter-vendors-in-validate-tab.human-spec.md`

Filter vendors and load their assignment, scheme, and component details.

**Spec**

- Open Validate.
- Open Vendors.
- Select the Validate tab.
- Select the Vendors tab.
- Press "Add Filter" to filter vendor based on a selected condition. Multiple filters can be added.
- Select a reference value according to the selected filter.
- Remove a filter if needed.
- Load Vendors once a filter(s) is (are) parameterized.

**Expected visible behavior**

- The Vendors table updates with matching rows.
- The user can open assignment, scheme, and component details from the visible result.

### Slide 220 - Edit Vendor filter and open details

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/validate/vendors/p220-edit-vendor-filter-and-open-details.human-spec.md`

Edit vendor filters and open details from the Vendors table.

**Spec**

- Open Validate.
- Open Vendors.
- Edit a filter if its values need to change.
- Add another filter if needed.
- Open a vendor details row.
- Press the three-vertical-points menu to display assignment, scheme, and component details.

**Expected visible behavior**

- The Vendors table updates with matching rows.
- The user can open assignment, scheme, and component details from the visible result.

### Slide 221 - Open vendor assignment, scheme, and component details

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/validate/vendors/p221-open-vendor-assignment-scheme-and-component-details.human-spec.md`

Open assignment, scheme, and component details from a vendor validation result.

**Spec**

- Open Validate.
- Open Vendors.
- Review Assignment Type ordered by priority hierarchy.
- Press an Assignment Name to display the vendor assignment.
- Review any displayed condition such as time condition, high value action, or customer location.
- Press a Scheme or Component to display the vendor scheme or component.

**Expected visible behavior**

- The Vendors table updates with matching rows.
- The user can open assignment, scheme, and component details from the visible result.

### Slide 222 - Open DPS Validator

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/validate/validator/p222-open-dps-validator.human-spec.md`

Open the DPS Validator and reach the input form.

**Spec**

- Open Validate.
- Open Validator.
- Open the Validate tab.
- Open Validator.
- Add Customer, Subscription, and Order Details.

**Expected visible behavior**

- The validator form or output section is visible.
- The displayed fee details can be inspected through visible UI sections.

### Slide 223 - Fill DPS Validator inputs

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/validate/validator/p223-fill-dps-validator-inputs.human-spec.md`

Fill customer, subscription, and order details in DPS Validator.

**Spec**

- Open Validate.
- Open Validator.
- Fill customer longitude and latitude.
- Optionally fill timestamp.
- Optionally fill User ID.
- Optionally fill Customer ID.
- Set whether the customer is a subscriber.
- Enter or select a vendor.
- Fill Basket Value.
- Optionally select Delivery Type.
- Optionally fill Schedule Delivery Time.
- Optionally select Conditions.

**Expected visible behavior**

- The validator form or output section is visible.
- The displayed fee details can be inspected through visible UI sections.

### Slide 224 - Inspect DPS Validator output

Runtime candidate: `yes`  
Sample file: `samples/src/logged/dps/validate/validator/p224-inspect-dps-validator-output.human-spec.md`

Inspect fee details, assignment origins, IDs, and JSON after validator calculation.

**Spec**

- Open Validate.
- Open Validator.
- Run the validator calculation.
- Review Delivery Fee, Service Fee, and Minimum Order Value sections.
- Review the assignments that contributed each fee.
- Review any applied Payment Method Fee override.
- Press each displayed ID to open its setup.
- Open or download the attached JSON for detailed information.

**Expected visible behavior**

- The validator form or output section is visible.
- The displayed fee details can be inspected through visible UI sections.
