# Slide 032 - Basket-Value Co-funding Configuration (HungerStation) (1/4)

Source: `DPS User Manual`, slide 32.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Basket-Value Co-funding Configuration (HungerStation) (1/4).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Use Basket-Value Co-funding Configuration (HungerStation) (1/4).

Basket-Value Co-funding: Configuration (HungerStation) (1/4) Currently no UI exists for setting a basket-based co-funding, which requires the loading of a .csv file into DPS.
To configure a basket-based co-funding, first create the campaign, subscription or incentive experiment the co-funding will target. The co-funding for subscriber experiments is automatically taken from the subscription setting. Then follow these steps to configure the co-funding: Before taking any step: make sure to have a Campaign/Subscription/Experiment configured 1 - Download the template .csv (Download Template) from the HS co-funding menu in the Validate tab 2 - Fill the .csv fields and save it 3 - Load the saved .csv into DPS by selecting it with Choose CSV File 4 - If complete and loaded properly, Upload CSV File.

The success or saved confirmation should appear.

## Compiler hints

- Suggested macro: `cofunding.hungerstation.basket.value.co.funding.configuration`.
- Source slide: `32`.
- Source folder: `logged/dps/cofunding/hungerstation`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Basket-Value Co-funding: Configuration (HungerStation) (1/4) Currently no UI exists for setting a basket-based co-funding, which requires the loading of a .csv file into DPS.
- To configure a basket-based co-funding, first create the campaign, subscription or incentive experiment the co-funding will target. The co-funding for subscriber experiments is automatically taken from the subscription setting. Then follow these steps to configure the co-funding: Before taking any step: make sure to have a Campaign/Subscription/Experiment configured 1 - Download the template .csv (Download Template) from the HS co-funding menu in the Validate tab 2 - Fill the .csv fields and save it 3 - Load the saved .csv into DPS by selecting it with Choose CSV File 4 - If complete and loaded properly, Upload CSV File
