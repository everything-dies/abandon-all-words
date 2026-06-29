import type { ClassificationArtifact } from "@aaw/aaw/classification/types";
import type { ProjectConfig } from "@aaw/aaw/config/types";
import type { TermIndex } from "@aaw/aaw/terms/types";
import type { VisitorRegistry } from "@aaw/aaw/visitors/types";
import type { SurfaceArtifact } from "@aaw/markdown/surface/types";
import type { SemanticTree } from "@aaw/markdown/tree/types";

export type LoadInput = {
  readonly config: string;
};

export type Project = {
  readonly config: ProjectConfig;
  readonly glossary: readonly SurfaceArtifact[];
  readonly terms: TermIndex;
  readonly specs: readonly SurfaceArtifact[];
  readonly trees: readonly SemanticTree[];
  readonly classifications: readonly ClassificationArtifact[];
  readonly visitors: VisitorRegistry;
};
