@generated
@source.dps-user-manual.page-134
@area.assignments
@domain.dps-assignments-campaigns
Feature: Campaign - open priority editing

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Campaign - open priority editing
    When Assignments: Campaigns Priority (1/2)
    And Select Campaigns
    And Edit Priority
    Then the expected DPS UI state should be visible
