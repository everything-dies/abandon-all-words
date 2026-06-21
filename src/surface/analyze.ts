import type {
  Content,
  Heading,
  List,
  ListItem,
  Nodes,
  Paragraph,
  Root,
  Table,
  TableCell,
  TableRow,
} from "mdast";
import type { Point, Position } from "unist";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

import type {
  SourceAnchor,
  SourceDocument,
  SurfaceArtifact,
  SurfaceBlock,
  SurfaceHeading,
  SurfaceListItem,
  SurfaceParagraph,
  SurfaceTable,
  SurfaceTableCell,
  SurfaceTableRow,
} from "./types.js";

type HeadingFrame = {
  depth: number;
  text: string;
};

type WalkContext = {
  sourcePath: string;
  blocks: SurfaceBlock[];
  headingStack: HeadingFrame[];
  counters: Record<string, number>;
};

type ListItemInput = {
  node: ListItem;
  ordered: boolean;
};

type TableCellInput = {
  cell: TableCell;
  rowId: string;
  index: number;
};

export function parse(document: SourceDocument): SurfaceArtifact {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(document.content);
  const context: WalkContext = {
    sourcePath: document.path,
    blocks: [],
    headingStack: [],
    counters: {},
  };

  for (const child of tree.children) {
    visitRootBlock(child, context);
  }

  return {
    schemaVersion: "surface/v0",
    source: {
      path: document.path,
      lineCount: countLines(document.content),
    },
    blocks: context.blocks,
  };
}

function visitRootBlock(node: Root["children"][number], context: WalkContext): void {
  switch (node.type) {
    case "heading":
      context.blocks.push(toHeading(node, context));
      return;
    case "paragraph":
      context.blocks.push(toParagraph(node, context));
      return;
    case "list":
      visitList(node, context);
      return;
    case "table":
      context.blocks.push(toTable(node, context));
      return;
    default:
      return;
  }
}

function visitList(list: List, context: WalkContext): void {
  for (const child of list.children) {
    context.blocks.push(toListItem({ node: child, ordered: Boolean(list.ordered) }, context));
  }
}

function toHeading(node: Heading, context: WalkContext): SurfaceHeading {
  const text = nodeText(node);
  context.headingStack = context.headingStack.filter((heading) => heading.depth < node.depth);
  context.headingStack.push({ depth: node.depth, text });

  return {
    id: nextId("heading", context),
    kind: "heading",
    depth: node.depth,
    text,
    anchor: anchorFor(node, context.sourcePath),
    headingPath: context.headingStack.map((heading) => heading.text),
  };
}

function toParagraph(node: Paragraph, context: WalkContext): SurfaceParagraph {
  return {
    id: nextId("paragraph", context),
    kind: "paragraph",
    text: nodeText(node),
    anchor: anchorFor(node, context.sourcePath),
    headingPath: headingPath(context),
  };
}

function toListItem(input: ListItemInput, context: WalkContext): SurfaceListItem {
  return {
    id: nextId("listItem", context),
    kind: "listItem",
    text: nodeText(input.node),
    ordered: input.ordered,
    anchor: anchorFor(input.node, context.sourcePath),
    headingPath: headingPath(context),
  };
}

function toTable(node: Table, context: WalkContext): SurfaceTable {
  const rows = node.children.map((row) => toTableRow(row, context));
  const [header, ...bodyRows] = rows;

  return {
    id: nextId("table", context),
    kind: "table",
    anchor: anchorFor(node, context.sourcePath),
    headingPath: headingPath(context),
    header: header?.cells ?? [],
    rows: bodyRows,
  };
}

function toTableRow(row: TableRow, context: WalkContext): SurfaceTableRow {
  const rowId = nextId("tableRow", context);

  return {
    id: rowId,
    anchor: anchorFor(row, context.sourcePath),
    cells: row.children.map((cell, index) => toTableCell({ cell, rowId, index }, context)),
  };
}

function toTableCell(input: TableCellInput, context: WalkContext): SurfaceTableCell {
  return {
    id: `${input.rowId}:cell-${input.index + 1}`,
    anchor: anchorFor(input.cell, context.sourcePath),
    text: nodeText(input.cell),
  };
}

function nodeText(node: Nodes): string {
  if ("value" in node && typeof node.value === "string") {
    return node.value.trim();
  }

  if ("children" in node && Array.isArray(node.children)) {
    return node.children
      .map((child) => nodeText(child as Content))
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }

  return "";
}

function anchorFor(node: { position?: Position | undefined }, sourcePath: string): SourceAnchor {
  if (!node.position) {
    throw new Error(`Markdown node in ${sourcePath} is missing source position metadata.`);
  }

  return {
    path: sourcePath,
    start: pointFor(node.position.start),
    end: pointFor(node.position.end),
  };
}

function pointFor(point: Point): SourceAnchor["start"] {
  return {
    line: point.line,
    column: point.column,
    offset: point.offset,
  };
}

function headingPath(context: WalkContext): string[] {
  return context.headingStack.map((heading) => heading.text);
}

function nextId(prefix: string, context: WalkContext): string {
  context.counters[prefix] = (context.counters[prefix] ?? 0) + 1;
  return `${prefix}-${context.counters[prefix]}`;
}

function countLines(content: string): number {
  if (content.length === 0) {
    return 0;
  }

  return content.split(/\r\n|\r|\n/).length;
}
