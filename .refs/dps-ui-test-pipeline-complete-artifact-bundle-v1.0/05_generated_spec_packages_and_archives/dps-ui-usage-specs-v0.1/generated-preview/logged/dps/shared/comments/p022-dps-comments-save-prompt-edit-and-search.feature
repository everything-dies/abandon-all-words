@generated
@source.dps-user-manual.page-022
@area.shared
@domain.dps-shared-comments
Feature: DPS Comments - save prompt, edit, and search

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: DPS Comments - save prompt, edit, and search
    When Save a Component or Assignment configuration
    And The comment prompt should appear after saving
    And Add a free-text comment to the prompt
    And Confirm the save
    And Search for the saved comment using the DPS search feature
    And The record associated with the comment should be found
    Then the saved state should be visible
