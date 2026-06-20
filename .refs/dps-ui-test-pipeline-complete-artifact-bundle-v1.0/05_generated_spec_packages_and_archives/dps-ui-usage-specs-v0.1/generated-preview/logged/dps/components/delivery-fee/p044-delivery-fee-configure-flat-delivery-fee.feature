@generated
@source.dps-user-manual.page-044
@area.components
@domain.dps-components-delivery-fee
Feature: Delivery Fee - configure flat delivery fee

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Delivery Fee - configure flat delivery fee
    When Open the Delivery Fee component creation form
    And Fill Base Component Name with a unique component name
    And Check Flat Delivery Fee
    And Fill Delivery Fee with a valid value
    And Save the component
    And The saved confirmation or comment prompt should appear
    And The Delivery Fee table should contain the unique component name
    Then the saved state should be visible
