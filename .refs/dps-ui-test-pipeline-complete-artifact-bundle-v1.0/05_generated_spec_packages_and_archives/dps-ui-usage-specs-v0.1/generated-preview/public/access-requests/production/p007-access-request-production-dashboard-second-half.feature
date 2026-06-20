@generated
@source.dps-user-manual.page-007
@area.access
@domain.access-request-production
Feature: Access request - production dashboard, second half

  Background:
    Given I am using the access request surface

  Scenario: Access request - production dashboard, second half
    When Request GLOBAL in the first Namespace field
    And Add the needed entity namespace with + Namespace
    And Do not select ALL as a namespace
    And Choose either read or write permission
    And Fill the Reason field
    And Continue to review
    And Request access when the review information is correct
    And Return to previous steps when the review information is incorrect
    Then the expected DPS UI state should be visible
