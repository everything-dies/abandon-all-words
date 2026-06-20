# Experiment Objective

The business outcome an experiment is trying to improve or measure.

Aliases: Experiment Objective, objective, target metric, KPI

## Meaning

An Experiment Objective tells DPS what outcome the experiment is about. The manual mentions
objectives such as profit, orders, and other pricing-related metrics.

The objective is especially important for Multi-Armed Bandit experiments because participant shares
are updated based on variant performance against the selected objective.

## Relationships

- Related to [Experiment](experiment.md): uses an objective to describe what is being tested.
- Related to [Multi-Armed Bandit](multi-armed-bandit.md): adjusts traffic based on the objective.
- Related to [Experiment Variant](experiment-variant.md): variants are compared against the
  objective.

## Spec-writing notes

- Include the objective when the scenario is about experiment setup.
- For Multi-Armed Bandit scenarios, do not omit the objective because it drives share changes.
