@generated
@source.dps-user-manual.page-052
@area.components
@domain.dps-components-minimum-order-value
Feature: MOV - configure flat small basket fee

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: MOV - configure flat small basket fee
    When For any MOV Type, user can configure a Flat SBF:
    And Activate the Small Order Fee toggle
    And Set a Hard MOV (lowest allowed basket value) and a Soft Small Basket Fee Cap (maximum value that can be added to reach the MOV)
    Then the expected DPS UI state should be visible
