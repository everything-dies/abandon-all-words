import { safeParse as safeParseSchema } from "@aaw/core/schema/validate";

import { artifact } from "./schema.js";
import type { AdvisoryArtifact } from "./types.js";

export function safeParse(value: unknown) {
  return safeParseSchema({ schema: artifact, value });
}

export function parse(value: unknown): AdvisoryArtifact {
  const result = safeParse(value);

  if (result.success) {
    return result.output;
  }

  throw new Error(
    result.issues
      .map((issue) => (issue.path.length > 0 ? `${issue.path}: ${issue.message}` : issue.message))
      .join("\n"),
  );
}
