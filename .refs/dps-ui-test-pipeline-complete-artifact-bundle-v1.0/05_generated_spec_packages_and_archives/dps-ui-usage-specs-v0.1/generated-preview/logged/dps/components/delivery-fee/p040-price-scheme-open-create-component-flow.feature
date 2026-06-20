@generated
@source.dps-user-manual.page-040
@area.components
@domain.dps-components-delivery-fee
Feature: Price Scheme - open create component flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Price Scheme - open create component flow
    When Open Price Schemes
    And Choose Components
    And Choose the component type of interest
    And Press Create New Component
    And The creation form for the selected component type should open
    Then the expected DPS UI state should be visible
