import { createHash } from "node:crypto";

import type { DataValue } from "@aaw/core/schema/types";
import type { SourceDocument } from "@aaw/core/source/types";
import { v1 } from "@aaw/prose-ast";

import { rawLinguisticsSchemaVersion } from "./types.js";
import type {
  RawLinguisticsBatch,
  RawLinguisticsDocument,
  RawLinguisticsDocumentJob,
  RawLinguisticsSentenceInput,
  RawLinguisticsSentenceSource,
} from "./types.js";

export type RawLinguisticsCache = {
  readonly read: (contentHash: string) => Promise<RawLinguisticsDocument | undefined>;
  readonly write: (document: RawLinguisticsDocument) => Promise<void>;
};

export const emptyRawLinguisticsCache: RawLinguisticsCache = {
  read: () => Promise.resolve(undefined),
  write: () => Promise.resolve(),
};

export function sentenceInputs(
  job: RawLinguisticsDocumentJob,
): readonly RawLinguisticsSentenceInput[] {
  return (
    job.sentences ??
    sentenceSources(job).map((sentence) => ({
      id: sentence.id,
      text: sentence.text,
    }))
  );
}

export function rawDocument(input: {
  readonly job: RawLinguisticsDocumentJob;
  readonly raw: RawLinguisticsBatch;
}): RawLinguisticsDocument {
  const document: SourceDocument = {
    content: input.job.content,
    path: input.job.sourcePath,
  };
  const stub = v1.fromMarkdownDocument(document);

  return {
    schemaVersion: rawLinguisticsSchemaVersion,
    source: {
      contentHash: contentHash(input.job.content),
      lineCount: stub.source.lineCount,
      path: input.job.sourcePath,
    },
    sentenceSourceMap: input.job.sentenceSourceMap ?? sentenceSources(input.job),
    raw: input.raw,
  };
}

export function contentHash(content: string): string {
  return createHash("sha256").update(content).digest("hex");
}

function sentenceSources(job: RawLinguisticsDocumentJob): readonly RawLinguisticsSentenceSource[] {
  const document: SourceDocument = {
    content: job.content,
    path: job.sourcePath,
  };
  const stub = v1.fromMarkdownDocument(document);

  return stub.root.edges.map((edge, index) => ({
    headingPath: headingPath(edge.node.attrs["headingPath"]),
    id: `${job.sourcePath}#sentence-${String(index + 1)}`,
    index,
    ...markdownStructure(edge.node.attrs),
    markdownKind: markdownKind(edge.node.attrs["markdownKind"]),
    ...(edge.node.sourceRanges === undefined ? {} : { sourceRanges: edge.node.sourceRanges }),
    span: edge.node.span,
    text: edge.node.text,
  }));
}

function headingPath(value: unknown): readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string") ? value : [];
}

function markdownKind(value: unknown): string {
  return typeof value === "string" ? value : "statement";
}

function markdownStructure(
  attrs: Readonly<Record<string, DataValue>>,
): Pick<RawLinguisticsSentenceSource, "links" | "listItem" | "table"> {
  return {
    ...(attrs["links"] === undefined ? {} : { links: attrs["links"] }),
    ...(attrs["listItem"] === undefined ? {} : { listItem: attrs["listItem"] }),
    ...(attrs["table"] === undefined ? {} : { table: attrs["table"] }),
  };
}
