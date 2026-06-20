@generated
@source.dps-user-manual.page-032
@area.validate
@domain.dps-validate-hs-co-funding
Feature: Basket-Value Co-funding - upload CSV through Validate

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Basket-Value Co-funding - upload CSV through Validate
    When Make sure a Campaign, Subscription, or Incentive Experiment exists for the co-funding target
    And Open the Validate tab
    And Open the HS Co-Funding menu
    And Download the CSV template
    And Fill the CSV fields and save the file
    And Choose the saved CSV file with Choose CSV File
    And Upload the CSV file
    And The upload should complete successfully when the CSV is valid
    Then the saved state should be visible
