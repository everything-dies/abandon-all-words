@generated
@source.dps-user-manual.page-180
@area.assignments
@domain.dps-assignments-experiments-incentive
Feature: Incentive Experiment - add target groups and save

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Incentive Experiment - add target groups and save
    When Add Target Group if needed
    And Press Save Experiment or Cancel to finalise or to drop
    And the Experiment. Warning: To stop an experiment toggle Activate Experiments OFF
    And then Save Experiment
    Then the saved state should be visible
