@generated
@source.dps-user-manual.page-214
@area.assignments
@domain.dps-assignments-experiments-concurrent
Feature: Concurrent Experiment - parent vertical selection behavior

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Concurrent Experiment - parent vertical selection behavior
    When Create or edit an experiment
    And Select the intended Vendor Parent Vertical
    And Add vendors using the vendor filter
    And Include a vendor that does not match the selected parent vertical
    And The effective experiment scope should follow the selected parent vertical
    And The selected vendors should be reviewed for transparency against the parent vertical
    Then the expected DPS UI state should be visible
