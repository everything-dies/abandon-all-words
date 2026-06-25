import type { AdvisoryArtifact } from "./types.js";

export function stamp(input: {
  readonly artifact: AdvisoryArtifact;
  readonly model: string;
  readonly name: string;
}): AdvisoryArtifact {
  return {
    ...input.artifact,
    provider: {
      name: input.name,
      model: input.model,
    },
  };
}
