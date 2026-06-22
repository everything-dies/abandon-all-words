import type { ProjectConfig } from "../config/types.js";
import type { ClassificationArtifact } from "../classification/types.js";
import type { SurfaceArtifact } from "../surface/types.js";
import type { TermIndex } from "../terms/types.js";
import type { SemanticTree } from "../tree/types.js";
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
