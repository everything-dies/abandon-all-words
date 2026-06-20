@generated
@source.dps-user-manual.page-082
@area.components
@domain.dps-components-payment-method-fee
Feature: Payment Method Fee - configure cash on delivery fee

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Payment Method Fee - configure cash on delivery fee
    When Set a meaningful Base Component Name
    And Set fee in absolute value for payment method 'Cash on Delivery'
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
