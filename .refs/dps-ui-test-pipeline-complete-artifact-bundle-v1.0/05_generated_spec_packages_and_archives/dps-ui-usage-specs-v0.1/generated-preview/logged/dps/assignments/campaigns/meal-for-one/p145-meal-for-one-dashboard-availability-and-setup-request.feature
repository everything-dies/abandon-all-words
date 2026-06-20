@generated
@source.dps-user-manual.page-145
@area.assignments
@domain.dps-assignments-campaigns-meal-for-one
Feature: Meal For One - dashboard availability and setup request

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Meal For One - dashboard availability and setup request
    When Open the Meal For One area or search for Meal For One configuration in DPS
    And The dashboard should not expose direct Meal For One configuration controls
    And The user should be directed to request setup from the DPS engineering team
    And The request should mention time period, Vendor IDs or ASA ID, and pricing values for Delivery Fee, Service Fee, and Minimum Order Value
    Then the expected DPS UI state should be visible
