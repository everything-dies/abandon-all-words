@generated
@source.dps-user-manual.page-193
@area.assignments
@domain.dps-assignments-experiments-subscriber
Feature: Subscriber Experiment - target groups, draft, save, and deactivate

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscriber Experiment - target groups, draft, save, and deactivate
    When Add Target Group if needed
    And Press Save Experiment to finalise it; Save Experiment as Draft for later editing; or Cancel to any editing. Warning: To stop an experiment toggle Activate Experiments OFF
    And then Save Experiment
    Then the saved state should be visible
