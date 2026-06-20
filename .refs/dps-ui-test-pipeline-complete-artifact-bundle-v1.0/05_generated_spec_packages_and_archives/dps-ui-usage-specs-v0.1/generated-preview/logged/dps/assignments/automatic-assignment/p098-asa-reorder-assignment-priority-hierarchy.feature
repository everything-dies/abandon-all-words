@generated
@source.dps-user-manual.page-098
@area.assignments
@domain.dps-assignments-automatic-assignment
Feature: ASA - reorder assignment priority hierarchy

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: ASA - reorder assignment priority hierarchy
    When Organise the hierarchy by clicking and dragging the ASA
    And Save or Cancel changes
    Then the saved state should be visible
