@generated
@source.dps-user-manual.page-009
@area.access
@domain.access-request-staging
Feature: Access request - staging dashboard, second half

  Background:
    Given I am using the access request surface

  Scenario: Access request - staging dashboard, second half
    When Add GLOBAL as the namespace for staging
    And Do not use other namespaces for staging access
    And Choose either read or write permission
    And Fill the Reason field
    And Continue to review
    And Request access when the review information is correct
    And Return to previous steps when the review information is incorrect
    Then the expected DPS UI state should be visible
