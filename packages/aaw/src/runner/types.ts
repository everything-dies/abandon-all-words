import type { ProjectConfig } from "../config/types.js";
import type { ClassificationArtifact } from "../classification/types.js";
import type { SurfaceArtifact } from "@aaw/markdown/surface/types";
import type { TermIndex } from "../terms/types.js";
import type { SemanticTree } from "@aaw/markdown/tree/types";
import type { VisitorRegistry } from "../visitors/types.js";

export type LoadInput = {
  config: string;
};

export type Project = {
  config: ProjectConfig;
  glossary: SurfaceArtifact[];
  terms: TermIndex;
  specs: SurfaceArtifact[];
  trees: SemanticTree[];
  classifications: ClassificationArtifact[];
  visitors: VisitorRegistry;
};
