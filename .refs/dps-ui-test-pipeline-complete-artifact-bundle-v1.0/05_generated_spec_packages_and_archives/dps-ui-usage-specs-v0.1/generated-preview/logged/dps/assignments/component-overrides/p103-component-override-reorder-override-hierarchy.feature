@generated
@source.dps-user-manual.page-103
@area.assignments
@domain.dps-assignments-component-overrides
Feature: Component Override - reorder override hierarchy

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Component Override - reorder override hierarchy
    When Organise the hierarchy by clicking and dragging the Override
    And Save or Cancel changes
    Then the saved state should be visible
