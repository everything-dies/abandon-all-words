import type { AdvisoryArtifact } from "./types.js";

export function stamp(input: {
  artifact: AdvisoryArtifact;
  model: string;
  name: string;
}): AdvisoryArtifact {
  return {
    ...input.artifact,
    provider: {
      name: input.name,
      model: input.model,
    },
  };
}
