@generated
@source.dps-user-manual.page-048
@area.components
@domain.dps-components-minimum-order-value
Feature: MOV - select MOV type

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: MOV - select MOV type
    When Open the Minimum Order Value component creation form
    And Open the MOV Type selector
    And Choose Drive Distance Dependent, Drive Time Dependent, Fleet Delay Dependent, or Flat MOV
    And The form should display the fields for the selected MOV type
    Then the expected DPS UI state should be visible
