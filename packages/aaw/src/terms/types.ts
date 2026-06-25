import type { SourceAnchor, SourceDocument } from "@aaw/markdown/surface/types";
import type { severities } from "@aaw/core/schema/primitives";

export type TermDiagnosticSeverity = (typeof severities)[number];

export type IndexInput = {
  documents: SourceDocument[];
  language?: string;
};

export type TermIndex = {
  schemaVersion: "terms/v0";
  language: string;
  diagnostics: TermDiagnostic[];
  entries: TermEntry[];
  aliases: TermAlias[];
  relationships: TermRelationship[];
  links: TermLink[];
};

export type TermDiagnostic = {
  id: string;
  severity: TermDiagnosticSeverity;
  code: string;
  message: string;
  anchor?: SourceAnchor;
  entries: string[];
};

export type TermEntry = {
  id: string;
  term: string;
  normalized: string;
  aliases: string[];
  source: TermSource;
  sections: TermSection[];
  relationships: TermRelationship[];
  links: TermLink[];
  definition?: string;
};

export type TermSource = {
  path: string;
  anchor: SourceAnchor;
};

export type TermSection = {
  title: string;
  anchor: SourceAnchor;
  text: string;
  role?: string;
};

export type TermRelationship = {
  id: string;
  sourceId: string;
  label: string;
  text: string;
  targetText: string;
  targetUrl: string;
  anchor: SourceAnchor;
  targetId?: string;
  targetTerm?: string;
  description?: string;
};

export type TermLink = {
  id: string;
  sourceId: string;
  text: string;
  url: string;
  anchor: SourceAnchor;
  targetId?: string;
  targetTerm?: string;
};

export type TermAlias = {
  termId: string;
  term: string;
  text: string;
  normalized: string;
  source: TermAliasSource;
  anchor?: SourceAnchor;
};

export type TermAliasSource = "canonical" | "aliases" | "reference";

export type TermMatch = {
  termId: string;
  term: string;
  alias: string;
  text: string;
  start: number;
  end: number;
  source: TermAliasSource;
};
