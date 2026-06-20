@generated
@source.dps-user-manual.page-053
@area.components
@domain.dps-components-minimum-order-value
Feature: MOV - configure distance based small basket fee

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: MOV - configure distance based small basket fee
    When For Drive Distance Dependent MOV Type, user can configure a Distance Based SBF:
    And Activate the Distance Based SBF toggle
    And Set a: Soft MOV: basket value to reach for allowing an order Hard MOV: lowest allowed basket value Small Basket Fee Cap: maximum value that can be added to reach the MOV
    Then the expected DPS UI state should be visible
