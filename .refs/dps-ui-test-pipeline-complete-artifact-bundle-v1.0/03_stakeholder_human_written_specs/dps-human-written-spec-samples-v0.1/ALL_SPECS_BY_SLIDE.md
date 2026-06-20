# All DPS human-written spec samples by slide

This file concatenates the stakeholder-facing source spec samples. Each section is also available as an individual file under `src/**`.

---

# Slide 006 - Request DPS Dashboard production access - start request

Source slide: DPS User Manual, slide 6.
Runtime candidate: no - stakeholder/reference only.

## What this story demonstrates

Request production access for the DPS Dashboard through the access request wizard.

## Human-written source spec sample

Request production access for the DPS Dashboard through the access request wizard.

For this case only, use the external access-request wizard instead of the DPS Dashboard.
Open the Service Desk application access request form.
Continue from the welcome page.
Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".
Continue to attributes.
Start the attributes step so namespaces can be selected.

The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler interpretation notes

- Candidate intent: `external.access.request.production.request`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 007 - Request DPS Dashboard production access - namespace and permissions

Source slide: DPS User Manual, slide 7.
Runtime candidate: no - stakeholder/reference only.

## What this story demonstrates

Complete the production access request with valid namespace and permission selections.

## Human-written source spec sample

Complete the production access request with valid namespace and permission selections.

For this case only, use the external access-request wizard instead of the DPS Dashboard.
Request GLOBAL as the first namespace.
Add each entity namespace of interest with "+ Namespace".
Do not select ALL as a namespace.
Select either read or write permission.
Fill the reason field.
Continue to review.
Review the request.
Request access when the information is correct.

The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler interpretation notes

- Candidate intent: `external.access.request.production.request`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 008 - Request DPS Dashboard staging access - start request

Source slide: DPS User Manual, slide 8.
Runtime candidate: no - stakeholder/reference only.

## What this story demonstrates

Request staging access for the DPS Dashboard through the access request wizard.

## Human-written source spec sample

Request staging access for the DPS Dashboard through the access request wizard.

For this case only, use the external access-request wizard instead of the DPS Dashboard.
Open the Service Desk application access request form.
Continue from the welcome page.
Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".
Continue to attributes.
Start the attributes step so namespaces can be selected.

The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler interpretation notes

- Candidate intent: `external.access.request.staging.request`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 009 - Request DPS Dashboard staging access - namespace and permissions

Source slide: DPS User Manual, slide 9.
Runtime candidate: no - stakeholder/reference only.

## What this story demonstrates

Complete the staging access request with the GLOBAL namespace and the required permission.

## Human-written source spec sample

Complete the staging access request with the GLOBAL namespace and the required permission.

For this case only, use the external access-request wizard instead of the DPS Dashboard.
Add the namespace GLOBAL for staging access.
Do not use another namespace for staging access.
Select either read or write permission.
Fill the reason field.
Continue to review.
Review the request.
Request access when the information is correct.

The DPS dashboard, selected portal page, or selected entity state is visible.

## Compiler interpretation notes

- Candidate intent: `external.access.request.staging.request`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 012 - Open DPS Dashboard from production Ops Portal

Source slide: DPS User Manual, slide 12.
Runtime candidate: yes.

## What this story demonstrates

Open the DPS Dashboard from a selected production Ops Portal.

## Human-written source spec sample

Open the DPS Dashboard from a selected production Ops Portal.

Start from the DPS Dashboard with a logged-in user.
Open the Ops Portal for the brand of interest.
Find the Dynamic Pricing Service Dashboard app card.
Open the Dynamic Pricing Service Dashboard.
If access is blocked while connected to VPN, retry without VPN or capture the access-blocked state.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `access.production.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `access.staging.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `access.entity.selection.select`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 021 - View DPS comments on listing and configuration pages

Source slide: DPS User Manual, slide 21.
Runtime candidate: yes.

## What this story demonstrates

Verify that comments added to components or assignments are visible in the listing tooltip and configuration page.

## Human-written source spec sample

Verify that comments added to components or assignments are visible in the listing tooltip and configuration page.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open a component or assignment that already has a comment.
Hover or focus the comment indicator on the listing page.
Open the component or assignment configuration page.
Review the comment field on the configuration page.

The visible UI state matches the described user action.

## Compiler interpretation notes

- Candidate intent: `comments.view`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `comments.add`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 032 - Upload HungerStation basket-value co-funding CSV

Source slide: DPS User Manual, slide 32.
Runtime candidate: yes.

## What this story demonstrates

Upload a basket-value co-funding CSV from the Validate tab.

## Human-written source spec sample

Upload a basket-value co-funding CSV from the Validate tab.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open the Validate tab.
Open the Co-Funding menu.
Download the template CSV.
Fill the CSV fields and save the file.
Choose the saved CSV file.
Upload the CSV file when the file is complete and loaded properly.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The visible UI state matches the described user action.

## Compiler interpretation notes

- Candidate intent: `validate.co.funding.hungerstation.upload`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 033 - Basket-value co-funding CSV field rules

Source slide: DPS User Manual, slide 33.
Runtime candidate: no - inherited vocabulary/context sample.

## Human-language context fragment sample

For this folder and its descendants, the compiler may use the following vocabulary and constraints unless a child fragment explicitly overrides them.

- CSV rows may identify vendors by vendor_id or chain_id.
- Start date and end date use YYYY-MM-DD and are inclusive.
- Basket value minimum and maximum thresholds are inclusive.
- Funding amount values are numeric with two possible decimals.
- Campaign, incentive experiment, and subscription IDs connect the row to the target assignment.
- The same campaign or subscription must not overlap date ranges for the same vendor or chain.

## Compiler interpretation notes

- This fragment is inherited by child case files during Vite plugin traversal.
- It exists to reduce repetition and keep case files focused on UI behavior.

---

# Slide 036 - Vendor group filter vocabulary

Source slide: DPS User Manual, slide 36.
Runtime candidate: no - inherited vocabulary/context sample.

## Human-language context fragment sample

For this folder and its descendants, the compiler may use the following vocabulary and constraints unless a child fragment explicitly overrides them.

- Available filters include AB Test, Activation Date, Chain ID, Chain name, Customer Types, Delivery Types, Key Account, Marketing Tag, Name, Tags, Vendor IDs, Vertical Type, Zone IDs, and Zone Names.
- Do not use Price Scheme IDs because it is deprecated.

## Compiler interpretation notes

- This fragment is inherited by child case files during Vite plugin traversal.
- It exists to reduce repetition and keep case files focused on UI behavior.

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

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 043 - Create distance-based Delivery Fee component

Source slide: DPS User Manual, slide 43.
Runtime candidate: yes.

## What this story demonstrates

Create a distance-based Delivery Fee component.

## Human-written source spec sample

Create a distance-based Delivery Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Delivery Fee".
Fill "Base Component Name" with a unique value like "Sample distance based Delivery Fee".
Select either "Drive Distance (Kilometers)" or "Drive Time (Minutes)" for this sample.
Fill at least one distance or time threshold and the matching Delivery Fee.
Add another interval when the story needs more threshold rows.
Remove an interval when the story covers deleting an unwanted threshold.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.delivery.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.delivery.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 048 - Select Minimum Order Value type

Source slide: DPS User Manual, slide 48.
Runtime candidate: yes.

## What this story demonstrates

Choose the Minimum Order Value type before configuring the component.

## Human-written source spec sample

Choose the Minimum Order Value type before configuring the component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Minimum Order Value".
Open the Minimum Order Value component create form.
Open the MOV Type selector.
Choose one MOV type: Drive Distance Dependent, Drive Time Dependent, Fleet Delay Dependent, or Flat MOV.
Confirm that the form displays the fields for the selected MOV type.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.minimum.order.value.select`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.minimum.order.value.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 050 - Create drive distance or drive time MOV component

Source slide: DPS User Manual, slide 50.
Runtime candidate: yes.

## What this story demonstrates

Create a distance- or time-dependent Minimum Order Value component.

## Human-written source spec sample

Create a distance- or time-dependent Minimum Order Value component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Minimum Order Value".
Fill "Base Component Name" with a unique value like "Sample drive distance or drive time".
Activate Fleet Delay to setup a MOV adjustment per Distance/Time Segment based on a Fleet Delay time.
Input Drive Time/Distance thresholds with the Minimum Order Value corresponding to said threshold.
Press "Add Drive Distance/Time Interval if additional Drive Time/Drive Distance thresholds are needed".
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.minimum.order.value.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 051 - Create fleet delay MOV component

Source slide: DPS User Manual, slide 51.
Runtime candidate: yes.

## What this story demonstrates

Create a fleet-delay-dependent Minimum Order Value component.

## Human-written source spec sample

Create a fleet-delay-dependent Minimum Order Value component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Minimum Order Value".
Fill "Base Component Name" with a unique value like "Sample fleet delay MOV".
Fill "Flat Minimum Order Value" with a valid amount like "10.00".
Input Fleet Delay thresholds with the Minimum Order Value corresponding to said threshold.
Press "Add Fleet Delay Intervals if additional Fleet Delay thresholds are needed".
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.minimum.order.value.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 052 - Configure flat Small Basket Fee

Source slide: DPS User Manual, slide 52.
Runtime candidate: yes.

## What this story demonstrates

Configure a flat Small Basket Fee on a Minimum Order Value component.

## Human-written source spec sample

Configure a flat Small Basket Fee on a Minimum Order Value component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Minimum Order Value".
Activate the Small Order Fee toggle.
Set a Hard MOV (lowest allowed basket value) and a Soft Small Basket Fee Cap (maximum value that can be added to reach the MOV).

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.minimum.order.value.small.basket.fee.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 053 - Configure distance-based Small Basket Fee

Source slide: DPS User Manual, slide 53.
Runtime candidate: yes.

## What this story demonstrates

Configure a distance-based Small Basket Fee on a Minimum Order Value component.

## Human-written source spec sample

Configure a distance-based Small Basket Fee on a Minimum Order Value component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Minimum Order Value".
Activate the Distance Based SBF toggle.
Set a: - Soft MOV: basket value to reach for allowing an order - Hard MOV: lowest allowed basket value - Small Basket Fee Cap: maximum value that can be added to reach the MOV.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.minimum.order.value.small.basket.fee.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 057 - Create percentage Fleet Delay Fee - basic fields

Source slide: DPS User Manual, slide 57.
Runtime candidate: yes.

## What this story demonstrates

Start a percentage Fleet Delay Fee component.

## Human-written source spec sample

Start a percentage Fleet Delay Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Fleet Delay".
Fill "Base Component Name" with a unique value like "Sample percentage Fleet Delay Fee basic".
Choose "Percentage for the type".
(optional) Input range(s) for Surcharge and/or Discount. These will make sure that the total Surcharge or Discount will remain within this range no matter the percentage applied.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.fleet.delay.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.fleet.delay.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 059 - Create absolute Fleet Delay Fee

Source slide: DPS User Manual, slide 59.
Runtime candidate: yes.

## What this story demonstrates

Create an absolute Fleet Delay Fee component.

## Human-written source spec sample

Create an absolute Fleet Delay Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Fleet Delay".
Fleet Delay Fee Absolute Type.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.fleet.delay.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 063 - Create Basket Value delivery deal component

Source slide: DPS User Manual, slide 63.
Runtime candidate: yes.

## What this story demonstrates

Create a Basket Value based delivery deal component.

## Human-written source spec sample

Create a Basket Value based delivery deal component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Basket Value".
Fill "Base Component Name" with a unique value like "Sample Basket Value delivery deal".
Define Basket Value ranges and associate each range to a Delivery Fee Surcharge/Discount.
Add More Values if more range(s) is (are) needed.
Remove to drop a range and its associated Surchage/Discount.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.basket.value.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 066 - Create absolute Service Fee component

Source slide: DPS User Manual, slide 66.
Runtime candidate: yes.

## What this story demonstrates

Create an absolute Service Fee component.

## Human-written source spec sample

Create an absolute Service Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Service Fee".
Fill "Base Component Name" with a unique value like "Sample absolute Service Fee".
Choose "Absolute for the type".
Fill "Service Fee" with a valid amount like "1.00".
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.service.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 067 - Create percentage Service Fee component

Source slide: DPS User Manual, slide 67.
Runtime candidate: yes.

## What this story demonstrates

Create a percentage Service Fee component with optional min and max caps.

## Human-written source spec sample

Create a percentage Service Fee component with optional min and max caps.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Service Fee".
Fill "Base Component Name" with a unique value like "Sample percentage Service Fee".
Choose "Percentage for the type".
Set the desired Service Fee value as a percentage of the Basket Value.
(optional) Set the Minimum and Maximum values for the Service Fee.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.service.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 070 - Create Priority Fee component

Source slide: DPS User Manual, slide 70.
Runtime candidate: yes.

## What this story demonstrates

Create a Priority Fee component.

## Human-written source spec sample

Create a Priority Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Priority Fee".
Fill "Base Component Name" with a unique value like "Sample Priority Fee".
Set the desired Priority Fee as a percentage of DBDF + Fleet Delay.
(optional) Set Minimum and Maximum Priority Fee values.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The reordered priority list remains visible after saving.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.priority.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 073 - Create Saver Fee component

Source slide: DPS User Manual, slide 73.
Runtime candidate: yes.

## What this story demonstrates

Create a Saver Fee component.

## Human-written source spec sample

Create a Saver Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Saver Fee".
Fill "Base Component Name" with a unique value like "Sample Saver Fee".
Set the desired Saver Fee calculated as a percentage of Distance Based Delivery Fee.
(optional) Set Minimum and Maximum Saver Fee values.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.saver.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 076 - Create Bad Weather Surcharge component

Source slide: DPS User Manual, slide 76.
Runtime candidate: yes.

## What this story demonstrates

Create a Bad Weather Surcharge component.

## Human-written source spec sample

Create a Bad Weather Surcharge component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Bad Weather Surcharge".
Fill "Base Component Name" with a unique value like "Sample Bad Weather Surcharge".
Set Surcharge values according to the weather condition and severity.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.bad.weather.surcharge.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 079 - Create Long Distance Fee component

Source slide: DPS User Manual, slide 79.
Runtime candidate: yes.

## What this story demonstrates

Create a Long Distance Fee component.

## Human-written source spec sample

Create a Long Distance Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Long Distance Fee".
Fill "Base Component Name" with a unique value like "Sample Long Distance Fee".
Select either "Drive Distance (Kilometers)" or "Drive Time (Minutes)" for this sample.
Fill at least one distance or time threshold and the matching Delivery Fee.
Input Fee for the desired Drive Distance or Drive Time tier.
Add another interval when the story needs more threshold rows.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.long.distance.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 082 - Create Payment Method Fee component

Source slide: DPS User Manual, slide 82.
Runtime candidate: yes.

## What this story demonstrates

Create a Payment Method Fee component for Cash on Delivery.

## Human-written source spec sample

Create a Payment Method Fee component for Cash on Delivery.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Payment Method Fee".
Fill "Base Component Name" with a unique value like "Sample Payment Method Fee".
Set fee in absolute value for payment method 'Cash on Delivery'.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.payment.method.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 085 - Create absolute Logistics Fee component

Source slide: DPS User Manual, slide 85.
Runtime candidate: yes.

## What this story demonstrates

Create an absolute Logistics Fee component.

## Human-written source spec sample

Create an absolute Logistics Fee component.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Logistics Fee".
Fill "Base Component Name" with a unique value like "Sample absolute Logistics Fee".
Choose "Absolute for the type".
Fill "Logistics Fee" with a valid amount like "1.25".
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.logistics.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 086 - Create percentage Logistics Fee component

Source slide: DPS User Manual, slide 86.
Runtime candidate: yes.

## What this story demonstrates

Create a percentage Logistics Fee component with optional min and max caps.

## Human-written source spec sample

Create a percentage Logistics Fee component with optional min and max caps.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Price Schemes".
Open "Components".
Choose "Logistics Fee".
Fill "Base Component Name" with a unique value like "Sample percentage Logistics Fee".
Choose "Percentage for the type".
Set the desired Logistics Fee value as a percentage of the Basket Value.
(optional) Set the Minimum and Maximum values for the Logistics Fee.
Save the component configuration.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `price.schemes.components.logistics.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `assignments.component.requirements.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 092 - Configure Automatic Assignment basics

Source slide: DPS User Manual, slide 92.
Runtime candidate: yes.

## What this story demonstrates

Configure the basic fields, target metric, vendor filters, and components for an Automatic Assignment.

## Human-written source spec sample

Configure the basic fields, target metric, vendor filters, and components for an Automatic Assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
Fill "Assignment Name" with a unique value like "Sample Automatic Assignment basics".
(optional) Set a Priority to the ASA.
(optional) Select a Target Metric and set a Target value or metric to the ASA.
Add Filter to select the vendor(s) to be associated with the ASA.
Select components to be associated with the filtered vendor(s).

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 093 - Add Automatic Assignment condition parameters

Source slide: DPS User Manual, slide 93.
Runtime candidate: yes.

## What this story demonstrates

Add location and time-based condition parameters to an Automatic Assignment.

## Human-written source spec sample

Add location and time-based condition parameters to an Automatic Assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
(optional) Add Condition if ASA requires a configuration conditioned by location and/or time.
(if condition is active) In the 'Priority' tab, select a component to associate with the condition(s).
(if condition is active) Add Parameter to add Customer Location and/or Time Recurrence condition(s) Warning:It is possible to add multiple Time Recurrence parameters for detailed time-related configurations.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.add`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 094 - Configure Automatic Assignment HVA, location, and daily recurrence

Source slide: DPS User Manual, slide 94.
Runtime candidate: yes.

## What this story demonstrates

Configure HVA, customer location, and daily time recurrence for an Automatic Assignment.

## Human-written source spec sample

Configure HVA, customer location, and daily time recurrence for an Automatic Assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
When conditions are active, select a High Value Action if required.
When customer location is active, select a location in the Customer Location tab.
When time recurrence is active, select Repeat Daily.
Set the daily Start Time and End Time.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 095 - Configure Automatic Assignment weekly recurrence

Source slide: DPS User Manual, slide 95.
Runtime candidate: yes.

## What this story demonstrates

Configure weekly recurrence for an Automatic Assignment.

## Human-written source spec sample

Configure weekly recurrence for an Automatic Assignment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
When time recurrence is active, select Repeat Weekly.
Toggle All Day on for full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 096 - Save Automatic Assignment and order priorities

Source slide: DPS User Manual, slide 96.
Runtime candidate: yes.

## What this story demonstrates

Save an Automatic Assignment and adjust condition priority order.

## Human-written source spec sample

Save an Automatic Assignment and adjust condition priority order.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
If necessary, create another priority with Add Condition.
Drag priorities into the desired order.
Verify that priorities at the top take precedence.
Save the automatic assignment.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.save`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 097 - Open ASA priority editor

Source slide: DPS User Manual, slide 97.
Runtime candidate: yes.

## What this story demonstrates

Open the priority editor for Automatic Assignments.

## Human-written source spec sample

Open the priority editor for Automatic Assignments.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
Open Automatic Assignments.
Click Edit Priority.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.priority.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 098 - Reorder ASA priority

Source slide: DPS User Manual, slide 98.
Runtime candidate: yes.

## What this story demonstrates

Reorder Automatic Assignment priority and save the changes.

## Human-written source spec sample

Reorder Automatic Assignment priority and save the changes.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments".
Drag an Automatic Assignment to the desired priority rank.
Save the priority changes.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The reordered priority list remains visible after saving.

## Compiler interpretation notes

- Candidate intent: `assignments.automatic.assignment.priority.reorder`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 101 - Open create Component Override flow

Source slide: DPS User Manual, slide 101.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Component Override form.

## Human-written source spec sample

Open the create-new Component Override form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Open Automatic Assignments.
Select the component type to override.
Create a new override.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 102 - Open Component Override priority editor

Source slide: DPS User Manual, slide 102.
Runtime candidate: yes.

## What this story demonstrates

Open the priority editor for component overrides.

## Human-written source spec sample

Open the priority editor for component overrides.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Select a component override.
Click Edit Priority.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.priority.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 103 - Reorder Component Override priority

Source slide: DPS User Manual, slide 103.
Runtime candidate: yes.

## What this story demonstrates

Reorder Component Override priority and save the changes.

## Human-written source spec sample

Reorder Component Override priority and save the changes.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Drag a component override to the desired priority rank.
Save the priority changes.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The reordered priority list remains visible after saving.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.priority.reorder`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 105 - Create Service Fee Override rule

Source slide: DPS User Manual, slide 105.
Runtime candidate: yes.

## What this story demonstrates

Create a Service Fee Override rule.

## Human-written source spec sample

Create a Service Fee Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Service Fee Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Service Fee Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.service.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 107 - Create Priority Fee Override rule

Source slide: DPS User Manual, slide 107.
Runtime candidate: yes.

## What this story demonstrates

Create a Priority Fee Override rule.

## Human-written source spec sample

Create a Priority Fee Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Priority Fee Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Priority Fee Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The reordered priority list remains visible after saving.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.priority.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 109 - Create Saver Fee Override rule

Source slide: DPS User Manual, slide 109.
Runtime candidate: yes.

## What this story demonstrates

Create a Saver Fee Override rule.

## Human-written source spec sample

Create a Saver Fee Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Saver Fee Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Saver Fee Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.saver.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 111 - Create Fleet Delay Override rule

Source slide: DPS User Manual, slide 111.
Runtime candidate: yes.

## What this story demonstrates

Create a Fleet Delay Override rule.

## Human-written source spec sample

Create a Fleet Delay Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Fleet Delay Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Fleet Delay Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.fleet.delay.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 113 - Create Minimum Order Value Override rule

Source slide: DPS User Manual, slide 113.
Runtime candidate: yes.

## What this story demonstrates

Create a Minimum Order Value Override rule.

## Human-written source spec sample

Create a Minimum Order Value Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Minimum Order Value Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Minimum Order Value Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.minimum.order.value.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 115 - Create Bad Weather Surcharge Override rule

Source slide: DPS User Manual, slide 115.
Runtime candidate: yes.

## What this story demonstrates

Create a Bad Weather Surcharge Override rule.

## Human-written source spec sample

Create a Bad Weather Surcharge Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Bad Weather Surcharge Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Bad Weather Surcharge Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.bad.weather.surcharge.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 117 - Create Payment Method Fee Override rule

Source slide: DPS User Manual, slide 117.
Runtime candidate: yes.

## What this story demonstrates

Create a Payment Method Fee Override rule.

## Human-written source spec sample

Create a Payment Method Fee Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Payment Method Fee Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
Save the Payment Method Fee Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.payment.method.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 119 - Create Logistics Fee Override rule

Source slide: DPS User Manual, slide 119.
Runtime candidate: yes.

## What this story demonstrates

Create a Logistics Fee Override rule.

## Human-written source spec sample

Create a Logistics Fee Override rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Automatic Assignments" and choose "Component Overrides".
Set a meaningful Logistics Fee Override Rule Name.
(optional) Set a Priority to the Override.
Add Filter to select the vendor(s) to be associated with the Override.
(optional) Add Condition for customer according to your needs.
Save the Logistics Fee Override.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.component.overrides.logistics.fee.create`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 122 - Open create Subscription Rule flow

Source slide: DPS User Manual, slide 122.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Subscription Rule form.

## Human-written source spec sample

Open the create-new Subscription Rule form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
Open Subscriptions.
Create a Subscription Rule.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 123 - Open Subscription priority editor

Source slide: DPS User Manual, slide 123.
Runtime candidate: yes.

## What this story demonstrates

Open the priority editor for subscription rules.

## Human-written source spec sample

Open the priority editor for subscription rules.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
Open Subscriptions.
Click Edit Priority.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.priority.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 124 - Reorder Subscription priority

Source slide: DPS User Manual, slide 124.
Runtime candidate: yes.

## What this story demonstrates

Reorder subscription rules and save the changes.

## Human-written source spec sample

Reorder subscription rules and save the changes.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
Drag a subscription rule to the desired priority rank.
Save the priority changes.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The reordered priority list remains visible after saving.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.priority.reorder`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 125 - Subscriptions (1/6)

Source slide: DPS User Manual, slide 125.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
Fill "Subscription Rule Name" with a unique value like "Sample Subscriptions".
(optional) Set a Priority to the Subscription.
Add Filter to select the vendor(s) to be associated with the Subscription.
(optional) Adjust the Co-funding cursor to define the benefit's funding share.
Select component(s) to be associated with the filtered vendor(s).

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 126 - Subscriptions (2/6)

Source slide: DPS User Manual, slide 126.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
(optional) Add Condition if the Subscription requires a configuration conditioned by location, time, and/or HVA.
(if condition is active) In the 'Priority' tab, select a Component to associate with the condition(s).
(if condition is active) Add Parameter to add Customer Location, Time Recurrence, and/or HVA condition(s) Warning:It is possible to add multiple Time Recurrence parameters for detailed time-related configurations.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 127 - Subscriptions (3/6)

Source slide: DPS User Manual, slide 127.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
When customer location is active, select a location in the Customer Location tab.
When time recurrence is active, select Repeat Daily.
Set Start Time and End Time for the daily configuration.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 128 - Subscriptions (4/6)

Source slide: DPS User Manual, slide 128.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 129 - Subscriptions (5/6)

Source slide: DPS User Manual, slide 129.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
When HVA condition is active, select the subject to which the HVA condition applies.
Set whether Number of Orders is less than should be checked.
Fill the Number of Orders threshold when checked.
Set whether Days since first order is less than should be checked.
Fill the Days since first order threshold when checked.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 130 - Subscriptions (6/6)

Source slide: DPS User Manual, slide 130.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscription Rule.

## Human-written source spec sample

Configure and save a Subscription Rule.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Subscriptions".
Create another priority with Add Condition if needed.
Drag priorities into the desired order.
Confirm that higher priorities appear above lower priorities.
Save the subscription rule.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.subscriptions.subscriptions`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 133 - Open create Campaign flow

Source slide: DPS User Manual, slide 133.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Campaign form.

## Human-written source spec sample

Open the create-new Campaign form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
Open Campaigns.
Create a new campaign.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 134 - Open Campaign priority editor

Source slide: DPS User Manual, slide 134.
Runtime candidate: yes.

## What this story demonstrates

Open the priority editor for campaigns.

## Human-written source spec sample

Open the priority editor for campaigns.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
Open Campaigns.
Click Edit Priority.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.priority.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 135 - Reorder Campaign priority

Source slide: DPS User Manual, slide 135.
Runtime candidate: yes.

## What this story demonstrates

Reorder campaigns and save the changes.

## Human-written source spec sample

Reorder campaigns and save the changes.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
Drag a campaign to the desired priority rank.
Save the priority changes.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

The reordered priority list remains visible after saving.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.priority.reorder`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.campaigns`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 137 - Campaigns (2/7)

Source slide: DPS User Manual, slide 137.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Campaign.

## Human-written source spec sample

Configure and save a Campaign.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
(if condition is active) Select a Location in the Customer Location tab if the Parameter is active.
(if condition is active) Select Repeat Daily for configuring Time Recurrence that happens on a constant daily basis.
(if condition is active) Set a Start Time and a End Time for the Daily configuration.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.campaigns`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 138 - Campaigns (3/7)

Source slide: DPS User Manual, slide 138.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Campaign.

## Human-written source spec sample

Configure and save a Campaign.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.campaigns`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 139 - Campaigns (4/7)

Source slide: DPS User Manual, slide 139.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Campaign.

## Human-written source spec sample

Configure and save a Campaign.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
When HVA condition is active, select the subject to which the HVA condition applies.
Set whether Number of Orders is less than should be checked.
Fill the Number of Orders threshold when checked.
Set whether Days since first order is less than should be checked.
Fill the Days since first order threshold when checked.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.campaigns`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.campaigns`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 141 - Campaigns (6/7)

Source slide: DPS User Manual, slide 141.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Campaign.

## Human-written source spec sample

Configure and save a Campaign.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
Select Delivery Fee, Minimum Order Value, or Basket Value Fee components to act as override components for the campaign duration.
Save the campaign.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.campaigns`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 142 - Configure Campaign customer attributes condition

Source slide: DPS User Manual, slide 142.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Campaign.

## Human-written source spec sample

Configure and save a Campaign.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Campaigns".
Under Conditions, add the Customer Attributes parameter.
Select one or more attributes.
Select Range or Exact.
Fill From and To values, or fill the exact value.
Select values to target.
Check Include Null Values if users with no attribute value should be included.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.campaigns.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 145 - Request Meal For One setup

Source slide: DPS User Manual, slide 145.
Runtime candidate: no - inherited vocabulary/context sample.

## Human-language context fragment sample

For this folder and its descendants, the compiler may use the following vocabulary and constraints unless a child fragment explicitly overrides them.

- Meal For One cannot currently be configured from the DPS Dashboard.
- Regional or local teams must reach out to DPS engineering for setup.
- The request should include time period, vendor IDs or ASA ID, and pricing values for Delivery Fee, Service Fee, and Minimum Order Value.
- To check M41 configuration, create a request and specify the configuration of interest.

## Compiler interpretation notes

- This fragment is inherited by child case files during Vite plugin traversal.
- It exists to reduce repetition and keep case files focused on UI behavior.

---

# Slide 152 - Import ASA as Experiment target groups

Source slide: DPS User Manual, slide 152.
Runtime candidate: yes.

## What this story demonstrates

Import an Automatic Assignment as experiment target groups.

## Human-written source spec sample

Import an Automatic Assignment as experiment target groups.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Choose an Automatic Assignment.
Click Import As.
Select Automatic Assignment Target Groups.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.import.asa.import`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 153 - Import ASA for Price Elasticity test

Source slide: DPS User Manual, slide 153.
Runtime candidate: yes.

## What this story demonstrates

Import an Automatic Assignment to populate target groups and variant delivery-fee values for a price elasticity test.

## Human-written source spec sample

Import an Automatic Assignment to populate target groups and variant delivery-fee values for a price elasticity test.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Choose an Automatic Assignment.
Click Import As.
Select ASA for Price Elasticity Test.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.import.asa.import`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 154 - Experiment: Import Automatic Assignment for Price Elasticity test (2/3)

Source slide: DPS User Manual, slide 154.
Runtime candidate: yes.

## What this story demonstrates

Complete ASA import settings for a price elasticity test.

## Human-written source spec sample

Complete ASA import settings for a price elasticity test.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Set up the percentage for each Variant as a ratio of Control.
Press "Continue To Rounding Logic".

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.import.asa.price.elasticity.experiment`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 155 - Configure Price Elasticity rounding logic

Source slide: DPS User Manual, slide 155.
Runtime candidate: yes.

## What this story demonstrates

Complete ASA import settings for a price elasticity test.

## Human-written source spec sample

Complete ASA import settings for a price elasticity test.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Choose "Round Logic Rule to be applied on Variants based on the percentage defined in the previous steps".
Set Minimum and Maximum: result values located out of the set scope, will round to the closest Minimum or Maximum.
Select the Rounding Resolution: the result value will be rounded towards the set Rounding Resolution.
Set Post-Rounding Reduction: a value applied as a subtraction to the result value.
Press "Import Variations once setup is complete".

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.import.asa.price.elasticity.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 156 - Toggle unequal traffic split

Source slide: DPS User Manual, slide 156.
Runtime candidate: yes.

## What this story demonstrates

Enable or disable unequal traffic split for an experiment.

## Human-written source spec sample

Enable or disable unequal traffic split for an experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open the experiment configuration.
Toggle unequal traffic split on or off according to the experiment risk profile.
Confirm that participant share controls reflect the selected split mode.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.traffic.split.toggle`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 159 - Open create Standard Experiment flow

Source slide: DPS User Manual, slide 159.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Standard Experiment form.

## Human-written source spec sample

Open the create-new Standard Experiment form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Standard Experiments".
Open Experiments.
Choose Standard Experiments.
Create a new experiment.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.standard.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.standard.standard`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 161 - Standard Experiments (2/8)

Source slide: DPS User Manual, slide 161.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Standard Experiment.

## Human-written source spec sample

Configure and save a Standard Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Standard Experiments".
Choose "AB Test".
Choose "Zones for the experiment".
(optional) Select Parent Verticals for the experiment.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.standard.standard`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 162 - Standard Experiments (3/8)

Source slide: DPS User Manual, slide 162.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Standard Experiment.

## Human-written source spec sample

Configure and save a Standard Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Standard Experiments".
Set the Number of Variations for the experiment.
Set Total Participant Share.
Optionally select an ASA to import configuration from.
Click Import after selecting an ASA.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.standard.standard`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 163 - Standard Experiments (4/8)

Source slide: DPS User Manual, slide 163.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Standard Experiment.

## Human-written source spec sample

Configure and save a Standard Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Standard Experiments".
Add a filter for vendors.
Fill values according to the selected filter type.
Optionally add a parameter for Customer Location or Time Recurrence.
If Customer Location is active, select customer locations.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.standard.standard`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 164 - Standard Experiments (5/8)

Source slide: DPS User Manual, slide 164.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Standard Experiment.

## Human-written source spec sample

Configure and save a Standard Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Standard Experiments".
When time recurrence is active, select Repeat Daily.
Set Start Time and End Time for the daily configuration.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.standard.standard`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 165 - Standard Experiments (6/8)

Source slide: DPS User Manual, slide 165.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Standard Experiment.

## Human-written source spec sample

Configure and save a Standard Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Standard Experiments".
When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.standard.standard`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 166 - Standard Experiments (7/8)

Source slide: DPS User Manual, slide 166.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Standard Experiment.

## Human-written source spec sample

Configure and save a Standard Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Standard Experiments".
Add a Component Type for the experiment.
Select a component for Control.
Select components for each Variation for every added component type.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.standard.standard`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 167 - Standard Experiments (8/8)

Source slide: DPS User Manual, slide 167.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Standard Experiment.

## Human-written source spec sample

Configure and save a Standard Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Standard Experiments".
Add another Target Group if needed.
Save the experiment.
To stop an experiment later, toggle Activate Experiment off and save the experiment.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.standard.standard`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 172 - Incentive Experiments (1/10)

Source slide: DPS User Manual, slide 172.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
When the configuration is ready, do not forget to toggle Activate Experiment ON.
Fill "Experiment Name" with a unique value like "Sample Incentive Experiments".
Fill "Experiment Hypothesis" with a short explanation of what this experiment should prove.
Choose "an Experiment Objective".

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 173 - Incentive Experiments (2/10)

Source slide: DPS User Manual, slide 173.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
Choose "AB Test".
Choose "Zones for the experiment".
(optional) Select Parent Verticals for the experiment.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 174 - Incentive Experiments (3/10)

Source slide: DPS User Manual, slide 174.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
Set the Number of Variations for the experiment.
Set Total Participant Share.
Check Is Incentive for Control or Variant records that should return strikethrough incentive prices.
Ensure at least one variant is marked as incentive.
Optionally select an ASA to import configuration from.
Click Import after selecting an ASA.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 175 - Incentive Experiments (4/10)

Source slide: DPS User Manual, slide 175.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
Add a filter for vendors.
Fill values according to the selected filter type.
Optionally add a parameter for HVA, Customer Location, or Time Recurrence.
If Customer Location is active, select customer locations.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 176 - Incentive Experiments (5/10)

Source slide: DPS User Manual, slide 176.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
When time recurrence is active, select Repeat Daily.
Set Start Time and End Time for the daily configuration.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 177 - Incentive Experiments (6/10)

Source slide: DPS User Manual, slide 177.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 178 - Incentive Experiments (7/10)

Source slide: DPS User Manual, slide 178.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
Add a Component Type for the experiment.
Select a component for Control.
Select components for each Variation for every added component type.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 179 - Incentive Experiments (8/10)

Source slide: DPS User Manual, slide 179.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
When HVA condition is active, select the subject to which the HVA condition applies.
Set whether Number of Orders is less than should be checked.
Fill the Number of Orders threshold when checked.
Set whether Days since first order is less than should be checked.
Fill the Days since first order threshold when checked.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 180 - Incentive Experiments (9/10)

Source slide: DPS User Manual, slide 180.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
Add another Target Group if needed.
Save the experiment.
To stop an experiment later, toggle Activate Experiment off and save the experiment.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.incentive`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 181 - Configure Incentive Experiment customer attributes condition

Source slide: DPS User Manual, slide 181.
Runtime candidate: yes.

## What this story demonstrates

Configure and save an Incentive Experiment.

## Human-written source spec sample

Configure and save an Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Incentive Experiments".
Under Conditions, add the Customer Attributes parameter.
Select one or more attributes.
Select Range or Exact.
Fill From and To values, or fill the exact value.
Select values to target.
Check Include Null Values if users with no attribute value should be included.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.incentive.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 184 - Open create Subscriber Experiment flow

Source slide: DPS User Manual, slide 184.
Runtime candidate: yes.

## What this story demonstrates

Open the create-new Subscriber Experiment form.

## Human-written source spec sample

Open the create-new Subscriber Experiment form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
Open Experiments.
Choose Subscriber Experiments.
Create a new experiment.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 185 - Subscriber Experiments (1/10)

Source slide: DPS User Manual, slide 185.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
When the configuration is ready, do not forget to toggle Activate Experiment ON.
Fill "Experiment Name" with a unique value like "Sample Subscriber Experiments".
Fill "Experiment Hypothesis" with a short explanation of what this experiment should prove.
Choose "an Experiment Objective".

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.subscriber`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 186 - Subscriber Experiments (2/10)

Source slide: DPS User Manual, slide 186.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
Choose "Zones for the experiment".
(optional) Select Parent Verticals for the experiment.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.subscriber`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 187 - Subscriber Experiments (3/10)

Source slide: DPS User Manual, slide 187.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
Set the Number of Variations for the experiment.
Set Total Participant Share.
Toggle Unequal Variant Split according to need.
Optionally select an ASA to import configuration from or an ASA for Price Elasticity test.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.subscriber`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 188 - Subscriber Experiments (4/10)

Source slide: DPS User Manual, slide 188.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
Add a filter for vendors.
Fill values according to the selected filter type.
Optionally add a parameter for HVA, Customer Location, or Time Recurrence.
If Customer Location is active, select customer locations.
Select Co-Funding Mode: Uniform Across Variants or Inherit Vendor Level Co-Funding.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.subscriber`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 189 - Subscriber Experiments (5/10)

Source slide: DPS User Manual, slide 189.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
When time recurrence is active, select Repeat Daily.
Set Start Time and End Time for the daily configuration.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.subscriber`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 190 - Subscriber Experiments (6/10)

Source slide: DPS User Manual, slide 190.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
When time recurrence is active, select Repeat Weekly.
Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.
If All Day is off, set Start Time and End Time.
Select the days of the week in Repeat on.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.subscriber`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 191 - Subscriber Experiments (7/10)

Source slide: DPS User Manual, slide 191.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
Add a Component Type for the experiment.
Select a component for Control.
Select components for each Variation for every added component type.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.subscriber`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 192 - Subscriber Experiments (8/10)

Source slide: DPS User Manual, slide 192.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
When HVA condition is active, select the subject to which the HVA condition applies.
Set whether Number of Orders is less than should be checked.
Fill the Number of Orders threshold when checked.
Set whether Days since first order is less than should be checked.
Fill the Days since first order threshold when checked.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.subscriber`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 193 - Subscriber Experiments (9/10)

Source slide: DPS User Manual, slide 193.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
Add another Target Group if needed.
Save the experiment, save the experiment as draft, or cancel changes.
To stop an experiment later, toggle Activate Experiment off and save the experiment.
When the save-comment prompt appears, write a short reason for the change.
Save the comment prompt.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.subscriber`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 194 - Configure Subscriber Experiment customer attributes condition

Source slide: DPS User Manual, slide 194.
Runtime candidate: yes.

## What this story demonstrates

Configure and save a Subscriber Experiment.

## Human-written source spec sample

Configure and save a Subscriber Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose "Subscriber Experiments".
Under Conditions, add the Customer Attributes parameter.
Select one or more attributes.
Select Range or Exact.
Fill From and To values, or fill the exact value.
Select values to target.
Check Include Null Values if users with no attribute value should be included.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.subscriber.configure`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 197 - Open create Switchback test flow

Source slide: DPS User Manual, slide 197.
Runtime candidate: yes.

## What this story demonstrates

Open the experiment form used to create a Switchback test.

## Human-written source spec sample

Open the experiment form used to create a Switchback test.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose the Switchback testing flow.
Open Experiments.
Choose Standard Experiments or Incentive Experiments.
Create a new experiment.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.switchback.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 198 - Enable Switchback test

Source slide: DPS User Manual, slide 198.
Runtime candidate: yes.

## What this story demonstrates

Enable Switchback Test in a Standard or Incentive Experiment.

## Human-written source spec sample

Enable Switchback Test in a Standard or Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Choose the Switchback testing flow.
Open a Standard or Incentive Experiment configuration.
Activate Switchback Test.
Confirm that Parent Vertical is not selectable for the Switchback test.
Confirm that the test requires 100% of the population for each variant.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.switchback.enable`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 201 - Open create Multi-Armed Bandit test flow

Source slide: DPS User Manual, slide 201.
Runtime candidate: yes.

## What this story demonstrates

Open the experiment form used to create a Multi-Armed Bandit test.

## Human-written source spec sample

Open the experiment form used to create a Multi-Armed Bandit test.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Open an experiment that supports Multi-Armed Bandit settings.
Open Experiments.
Choose Standard Experiments or Incentive Experiments.
Create a new experiment.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.multi.armed.bandit.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 202 - Enable Multi-Armed Bandit test

Source slide: DPS User Manual, slide 202.
Runtime candidate: yes.

## What this story demonstrates

Enable Multi-Armed Bandit mode in a Standard or Incentive Experiment.

## Human-written source spec sample

Enable Multi-Armed Bandit mode in a Standard or Incentive Experiment.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Experiments".
Open an experiment that supports Multi-Armed Bandit settings.
Open a Standard or Incentive Experiment configuration.
Select an Experiment Objective.
Enable Multi-Armed Bandit.
Confirm that variant share behavior is driven by the selected objective.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.multi.armed.bandit.enable`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 206 - Leave component fields empty for Partial Experiment

Source slide: DPS User Manual, slide 206.
Runtime candidate: yes.

## What this story demonstrates

Configure a Partial Experiment by leaving selected component fields empty.

## Human-written source spec sample

Configure a Partial Experiment by leaving selected component fields empty.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open an experiment target group with component fields.
Leave the desired component fields empty.
Confirm that undefined components will be filled from a lower assignment layer.
Use a zero-value component if the intention is to explicitly exclude a component.

A save confirmation or comment prompt appears when the record is saved.
The created or updated record appears in the relevant DPS listing table.

## Compiler interpretation notes

- Candidate intent: `assignments.experiments.partial.leave`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `validate.vendors.filter`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 220 - Edit Vendor filter and open details

Source slide: DPS User Manual, slide 220.
Runtime candidate: yes.

## What this story demonstrates

Edit vendor filters and open details from the Vendors table.

## Human-written source spec sample

Edit vendor filters and open details from the Vendors table.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Vendors".
Edit a filter if its values need to change.
Add another filter if needed.
Open a vendor details row.
Click the three-vertical-points menu to display assignment, scheme, and component details.

The Vendors table updates to show the requested vendor details, assignments, schemes, or components.

## Compiler interpretation notes

- Candidate intent: `validate.vendors.edit`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 221 - Open vendor assignment, scheme, and component details

Source slide: DPS User Manual, slide 221.
Runtime candidate: yes.

## What this story demonstrates

Open assignment, scheme, and component details from a vendor validation result.

## Human-written source spec sample

Open assignment, scheme, and component details from a vendor validation result.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Vendors".
Review Assignment Type ordered by priority hierarchy.
Click an Assignment Name to display the vendor assignment.
Review any displayed condition such as time condition, high value action, or customer location.
Click a Scheme or Component to display the vendor scheme or component.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `validate.vendors.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

---

# Slide 222 - Open DPS Validator

Source slide: DPS User Manual, slide 222.
Runtime candidate: yes.

## What this story demonstrates

Open the DPS Validator and reach the input form.

## Human-written source spec sample

Open the DPS Validator and reach the input form.

Start from the DPS Dashboard with a logged-in user.
Use staging and an active Global Entity unless this case explicitly says otherwise.
Open "Validate".
Choose "Validator".
Open the Validate tab.
Click Validator.
Add Customer, Subscription, and Order Details.

The expected tab, page, drawer, dialog, form, or editor is visible.

## Compiler interpretation notes

- Candidate intent: `validate.validator.open`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `validate.validator.fill`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.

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

## Compiler interpretation notes

- Candidate intent: `validate.validator.inspect`.
- This is source sugar for the Vite plugin, not hand-maintained Gherkin.
- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.
- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.
