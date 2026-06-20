# Bad Weather Surcharge

An additional fee applied during challenging weather conditions.

Aliases: BWS, Bad Weather Surcharge, weather surcharge

## Meaning

Bad Weather Surcharge is an add-on component. It applies when weather conditions such as
temperature, rain, or snow reach configured severity levels.

The manual describes severity levels as organized by hierarchy, and multiple weather conditions can
contribute to the final surcharge.

## Relationships

- Related to [Component](../core/component.md): BWS is one possible add-on component.
- Related to [Assignment Hierarchy](../core/assignment-hierarchy.md): if no applicable BWS exists,
  the component can remain empty.
- Related to [Final Configuration](../validation/final-configuration.md): shows whether BWS was
  applied and from which assignment.

## Spec-writing notes

- Include the weather condition and severity.
- If no surcharge should apply, say whether weather is normal or the BWS component is absent.
