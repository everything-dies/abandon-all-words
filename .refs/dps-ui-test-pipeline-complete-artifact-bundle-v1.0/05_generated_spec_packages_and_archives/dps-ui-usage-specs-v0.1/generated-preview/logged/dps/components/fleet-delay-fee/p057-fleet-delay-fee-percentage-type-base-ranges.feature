@generated
@source.dps-user-manual.page-057
@area.components
@domain.dps-components-fleet-delay-fee
Feature: Fleet Delay Fee - percentage type, base ranges

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Fleet Delay Fee - percentage type, base ranges
    When Set a meaningful Base Component Name
    And Select Percentage for the type
    And (optional) Enter range(s) for Surcharge and/or Discount. These will make sure that the total Surcharge or Discount will remain within this range no matter the percentage applied
    Then the expected DPS UI state should be visible
