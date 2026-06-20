@generated
@source.dps-user-manual.page-049
@area.components
@domain.dps-components-minimum-order-value
Feature: MOV - configure flat MOV

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: MOV - configure flat MOV
    When Set a meaningful Base Component Name
    And Enter a Minimum Order Value
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
