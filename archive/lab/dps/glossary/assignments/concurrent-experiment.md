# Concurrent Experiment

The ability to run more than one experiment at the same time when they do not conflict.

Aliases: Concurrent Experiment, concurrent experimentation, overlapping experiments

## Meaning

DPS can allow multiple experiments to run at once when they test different components or operate in
different zones or verticals. DPS prevents certain overlaps, especially when the same price
component, experiment type, zones, and parent vertical would conflict.

Even when allowed, concurrent experiments may create interaction effects. For example, one
experiment changing Delivery Fee and another changing Service Fee may be acceptable individually but
problematic together.

## Relationships

- Related to [Experiment](experiment.md): concurrent experiments are multiple experiments active
  together.
- Related to [Parent Vertical](../core/vertical.md): helps separate experiments by business
  vertical.
- Related to [Zone](../core/zone.md): helps determine whether experiments overlap.
- Related to [Interaction Effect](interaction-effect.md): combined behavior that is not visible when
  experiments are evaluated separately.

## Spec-writing notes

- Include the component, zone, experiment type, and parent vertical for each experiment.
- If the expected result combines two experiments, describe the final combined customer price.
