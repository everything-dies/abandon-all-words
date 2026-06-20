@generated
@source.dps-user-manual.page-008
@area.access
@domain.access-request-staging
Feature: Access request - staging dashboard, first half

  Background:
    Given I am using the access request surface

  Scenario: Access request - staging dashboard, first half
    When Open the Service Desk application access request wizard for staging access
    And Press Continue on the welcome page
    And Search for Dynamic Pricing Service, shown as logistics-dynamic-pricing
    And Continue to the attributes step
    And Start the attributes selection flow
    Then the expected DPS UI state should be visible
