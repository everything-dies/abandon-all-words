import { safeParse as safeParseSchema } from "@aaw/core/schema/validate";

import { validate } from "./references.js";
import { artifact } from "./schema.js";
import type { IntentArtifact, ValidationIssue, ValidationResult } from "./types.js";

export function safeParse(value: unknown): ValidationResult<IntentArtifact> {
  const result = safeParseSchema({ schema: artifact, value });

  if (!result.success) {
    return result;
  }

  const output: IntentArtifact = result.output;
  const issues = validate(output);

  return issues.length === 0
    ? {
        success: true,
        output,
        issues: [],
      }
    : {
        success: false,
        issues,
      };
}

export function parse(value: unknown): IntentArtifact {
  const result = safeParse(value);

  if (result.success) {
    return result.output;
  }

  throw new Error(result.issues.map(format).join("\n"));
}

function format(issue: ValidationIssue): string {
  return issue.path.length > 0 ? `${issue.path}: ${issue.message}` : issue.message;
}
