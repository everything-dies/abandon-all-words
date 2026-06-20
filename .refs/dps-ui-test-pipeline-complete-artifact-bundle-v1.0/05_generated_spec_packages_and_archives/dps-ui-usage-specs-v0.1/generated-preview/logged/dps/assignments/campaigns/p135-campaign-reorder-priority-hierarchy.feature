@generated
@source.dps-user-manual.page-135
@area.assignments
@domain.dps-assignments-campaigns
Feature: Campaign - reorder priority hierarchy

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Campaign - reorder priority hierarchy
    When Organise the hierarchy by dragging the Campaign
    And Save or Cancel changes
    Then the saved state should be visible
