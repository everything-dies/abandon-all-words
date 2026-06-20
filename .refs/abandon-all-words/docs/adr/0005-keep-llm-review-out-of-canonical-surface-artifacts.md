# Keep LLM Review Out of Canonical Surface Artifacts

The **Parser Library** emits deterministic **Surface Artifacts** without relying on LLM output as canonical structure. The **Main Library** may require **Managed LLM Review** as a curated quality gate for ambiguity detection, candidate explanation, and authoring feedback, but model output does not mutate the canonical Surface Artifact.

## Consequences

This preserves reproducibility for parsing while allowing the higher-level workflow to depend on a curated or fine-tuned LLM for product quality. Arbitrary user-provided models should not be treated as equivalent to the managed review path unless they pass explicit compatibility and quality checks.
