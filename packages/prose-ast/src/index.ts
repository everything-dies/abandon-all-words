import {
  diagnosticSeverities,
  edgeRels,
  fromDocument,
  nodeKinds,
  parseStatement,
  provenances,
  schemaVersion,
} from "./prose-ast/index.js";

export * from "./prose-ast/index.js";
export * as v1 from "./v1/index.js";

export const proseAst = {
  diagnosticSeverities,
  edgeRels,
  fromDocument,
  nodeKinds,
  parseStatement,
  provenances,
  schemaVersion,
};
