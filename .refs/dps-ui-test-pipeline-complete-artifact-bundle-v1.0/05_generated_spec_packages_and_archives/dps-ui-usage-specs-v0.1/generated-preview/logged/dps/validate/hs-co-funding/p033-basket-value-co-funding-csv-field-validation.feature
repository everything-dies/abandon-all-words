@generated
@source.dps-user-manual.page-033
@area.validate
@domain.dps-validate-hs-co-funding
Feature: Basket-Value Co-funding - CSV field validation

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Basket-Value Co-funding - CSV field validation
    When Prepare a basket-value co-funding CSV file
    And Fill either vendor_id or chain_id
    And Fill start_date and end_date in YYYY-MM-DD format
    And Fill basket_value_min_threshold and basket_value_max_threshold as inclusive numeric values
    And Fill the relevant funding amount field
    And Provide campaign_id, incentive_exp_id, or subscription_id for the target assignment
    And Upload the CSV through HS Co-Funding
    And The upload should reject overlapping date ranges for the same vendor or chain when the same Campaign or Subscription applies
    Then the validation output should be visible
