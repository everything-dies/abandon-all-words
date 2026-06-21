import type { ProjectConfig } from "../config/types.js";
import type { SurfaceArtifact } from "../surface/types.js";
import type { VisitorRegistry } from "../visitors/types.js";

export type LoadInput = {
  config: string;
};

export type Project = {
  config: ProjectConfig;
  glossary: SurfaceArtifact[];
  specs: SurfaceArtifact[];
  visitors: VisitorRegistry;
};
