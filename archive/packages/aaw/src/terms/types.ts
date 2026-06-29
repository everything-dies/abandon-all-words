import type { severities } from "@aaw/core/schema/primitives";
import type { SourceAnchor, SourceDocument } from "@aaw/markdown/surface/types";

export type TermDiagnosticSeverity = (typeof severities)[number];

export type IndexInput = {
  readonly documents: readonly SourceDocument[];
  readonly language?: string;
};

export type TermIndex = {
  readonly schemaVersion: "terms/v0";
  readonly language: string;
  readonly diagnostics: readonly TermDiagnostic[];
  readonly entries: readonly TermEntry[];
  readonly aliases: readonly TermAlias[];
  readonly relationships: readonly TermRelationship[];
  readonly links: readonly TermLink[];
};

export type TermDiagnostic = {
  readonly id: string;
  readonly severity: TermDiagnosticSeverity;
  readonly code: string;
  readonly message: string;
  readonly anchor?: SourceAnchor;
  readonly entries: readonly string[];
};

export type TermEntry = {
  readonly id: string;
  readonly term: string;
  readonly normalized: string;
  readonly aliases: readonly string[];
  readonly source: TermSource;
  readonly sections: readonly TermSection[];
  readonly relationships: readonly TermRelationship[];
  readonly links: readonly TermLink[];
  readonly definition?: string;
};

export type TermSource = {
  readonly path: string;
  readonly anchor: SourceAnchor;
};

export type TermSection = {
  readonly title: string;
  readonly anchor: SourceAnchor;
  readonly text: string;
  readonly role?: string;
};

export type TermRelationship = {
  readonly id: string;
  readonly sourceId: string;
  readonly label: string;
  readonly text: string;
  readonly targetText: string;
  readonly targetUrl: string;
  readonly anchor: SourceAnchor;
  readonly targetId?: string;
  readonly targetTerm?: string;
  readonly description?: string;
};

export type TermLink = {
  readonly id: string;
  readonly sourceId: string;
  readonly text: string;
  readonly url: string;
  readonly anchor: SourceAnchor;
  readonly targetId?: string;
  readonly targetTerm?: string;
};

export type TermAlias = {
  readonly termId: string;
  readonly term: string;
  readonly text: string;
  readonly normalized: string;
  readonly source: TermAliasSource;
  readonly anchor?: SourceAnchor;
};

export type TermAliasSource = "canonical" | "aliases" | "reference";

export type TermMatch = {
  readonly termId: string;
  readonly term: string;
  readonly alias: string;
  readonly text: string;
  readonly start: number;
  readonly end: number;
  readonly source: TermAliasSource;
};
