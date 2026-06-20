@generated
@source.dps-user-manual.page-152
@area.assignments
@domain.dps-assignments-experiments-shared
Feature: Experiment - import ASA as target groups

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Experiment - import ASA as target groups
    When Doing so will automatically populate the experiment's target group with the vendors associated with that ASA
    And A current limitation of this automation is that only one Target Group can be configured this way
    And Experiment: Import Automatic Assignment as Target Groups
    And Choose an Automatic Assignment
    And Press Import As
    And Select Automatic Assignment Target Groups
    Then the expected DPS UI state should be visible
