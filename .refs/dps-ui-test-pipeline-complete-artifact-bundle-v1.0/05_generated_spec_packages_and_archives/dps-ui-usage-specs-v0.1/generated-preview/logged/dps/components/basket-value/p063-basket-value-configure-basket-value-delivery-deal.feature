@generated
@source.dps-user-manual.page-063
@area.components
@domain.dps-components-basket-value
Feature: Basket Value - configure basket value delivery deal

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Basket Value - configure basket value delivery deal
    When Set a meaningful Base Component Name
    And Define Basket Value ranges and associate each range to a Delivery Fee Surcharge/Discount
    And Add More Values if more range(s) is (are) needed
    And Remove to drop a range and its associated Surchage/Discount
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
