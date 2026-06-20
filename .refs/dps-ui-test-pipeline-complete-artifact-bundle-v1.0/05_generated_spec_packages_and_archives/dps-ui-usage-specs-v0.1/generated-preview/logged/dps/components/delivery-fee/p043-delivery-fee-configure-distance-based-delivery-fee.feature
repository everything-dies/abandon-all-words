@generated
@source.dps-user-manual.page-043
@area.components
@domain.dps-components-delivery-fee
Feature: Delivery Fee - configure distance based delivery fee

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Delivery Fee - configure distance based delivery fee
    When Open the Delivery Fee component creation form
    And Fill Base Component Name with a unique component name
    And Choose Drive Distance or Drive Time as the metric
    And Fill the distance or time thresholds
    And Fill the Delivery Fee value for each threshold
    And Add more intervals when another threshold is needed
    And Remove an interval when it is not needed
    And Save the component
    And The saved confirmation or comment prompt should appear
    Then the saved state should be visible
