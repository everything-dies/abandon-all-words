@generated
@source.dps-user-manual.page-141
@area.assignments
@domain.dps-assignments-campaigns
Feature: Campaign - select override components and save

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Campaign - select override components and save
    When Set Delivery Fee, Minimum Order Value and/or Basket Value Fee components that will act as Override Component(s) for the duration of the Campaign
    And Press Save Campaign or Cancel to finalise and record or to drop the Assignment configuration
    Then the saved state should be visible
