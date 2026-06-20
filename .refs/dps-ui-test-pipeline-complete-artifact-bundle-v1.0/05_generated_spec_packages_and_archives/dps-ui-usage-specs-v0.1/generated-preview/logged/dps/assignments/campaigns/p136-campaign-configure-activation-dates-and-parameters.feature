@generated
@source.dps-user-manual.page-136
@area.assignments
@domain.dps-assignments-campaigns
Feature: Campaign - configure activation, dates, and parameters

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Campaign - configure activation, dates, and parameters
    When When the configuration is ready, do not forget to
    And toggle Activate Campaign ON
    And Set a meaningful Campaign Name
    And (optional) Set a Priority to the Campaign
    And Set Start Date and End Date for defining the duration of the campaign
    And (optional) Add Parameter if the campaign is based on HVA, Customer Location and/or Time Recurrence
    Then the expected DPS UI state should be visible
