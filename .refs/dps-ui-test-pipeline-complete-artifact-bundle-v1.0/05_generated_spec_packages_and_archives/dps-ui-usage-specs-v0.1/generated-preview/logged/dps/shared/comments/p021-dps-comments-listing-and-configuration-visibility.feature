@generated
@source.dps-user-manual.page-021
@area.shared
@domain.dps-shared-comments
Feature: DPS Comments - listing and configuration visibility

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: DPS Comments - listing and configuration visibility
    When Open a Components or Assignments listing page that contains a saved comment
    And Hover over or focus the comment indicator on a row
    And The comment should be visible as a tooltip on the listing page
    And Open the configuration page for the same record
    And The comment should be visible on the configuration page
    Then the saved state should be visible
