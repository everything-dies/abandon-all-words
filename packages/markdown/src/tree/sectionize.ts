import type {
  Heading,
  Link,
  List,
  ListItem,
  Nodes,
  Paragraph,
  Root,
  Table,
  TableCell,
  TableRow,
} from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

import type { DataRecord } from "@aaw/core/schema/types";
import type { SourceAnchor } from "@aaw/core/source/types";

import { anchorFor, render, renderedAnchor, sentenceSpans, startsInside } from "./positions.js";
import type { SectionizeInput, SemanticNode, SemanticTree, SourcePoint } from "./types.js";

type SectionFrame = {
  readonly id: string;
  readonly depth: number;
  readonly headingPath: readonly string[];
  readonly role?: string;
};

type WalkState = {
  readonly root: SemanticNode;
  readonly stack: readonly SectionFrame[];
  readonly sourcePath: string;
  readonly language: string;
};

type NodeContext = {
  readonly sourcePath: string;
  readonly headingPath: readonly string[];
  readonly role?: string;
};

type ListParent = {
  readonly id: string;
  readonly text: string;
};

type Sentence = {
  readonly text: string;
  readonly index: number;
  readonly anchor: SourceAnchor;
  readonly points: readonly SourcePoint[];
};

type PositionedLink = {
  readonly link: SemanticNode;
  readonly ownership: SourceAnchor;
};

type TableInput = {
  readonly context: NodeContext;
  readonly node: Table;
};

type TableRowInput = TableInput & {
  readonly header: boolean;
  readonly row: TableRow;
  readonly index: number;
  readonly columns: readonly string[];
};

type TableCellInput = TableRowInput & {
  readonly cell: TableCell;
  readonly cellIndex: number;
};

const defaultLanguage = "en";

const roleAliases: Record<string, string> = {
  "business intent": "business-intent",
  "business rule": "business-rule",
  "business rules": "business-rule",
  given: "starting-point",
  resolution: "resolution",
  "resolution examples": "resolution",
  "resolution matrix": "resolution",
  setup: "starting-point",
  "starting point": "starting-point",
  then: "expected-outcome",
  "visible workflow": "visible-workflow",
  when: "visible-workflow",
  workflow: "visible-workflow",
  "expected outcome": "expected-outcome",
  "expected outcomes": "expected-outcome",
  "expected result": "expected-outcome",
  "expected results": "expected-outcome",
  "required checks": "expected-outcome",
  "checks to preserve": "expected-outcome",
};

export function sectionize(input: SectionizeInput): SemanticTree {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(input.document.content);
  const language = input.language ?? defaultLanguage;
  const initial = state({
    document: input.document,
    language,
    root: root({ document: input.document }),
  });
  const result = tree.children.reduce(visit, initial);

  return {
    schemaVersion: "tree/v0",
    source: {
      path: input.document.path,
      lineCount: countLines(input.document.content),
    },
    language,
    root: result.root,
  };
}

function state(input: {
  readonly document: SectionizeInput["document"];
  readonly language: string;
  readonly root: SemanticNode;
}): WalkState {
  return {
    root: input.root,
    stack: [],
    sourcePath: input.document.path,
    language: input.language,
  };
}

function root(input: { readonly document: SectionizeInput["document"] }): SemanticNode {
  return {
    id: `${input.document.path}:1:1:document`,
    kind: "document",
    anchor: documentAnchor(input.document),
    headingPath: [],
    text: sourceText(input.document.content),
    children: [],
    meta: {
      path: input.document.path,
    },
  };
}

function visit(state: WalkState, node: Root["children"][number]): WalkState {
  switch (node.type) {
    case "heading":
      return section({ node, state });
    case "list":
      return append({ state, child: statementList({ node, state }) });
    case "paragraph":
      return append({ state, child: paragraphList({ node, state }) });
    case "table":
      return append({ state, child: table({ node, context: context(state) }) });
    default:
      return state;
  }
}

function section(input: { readonly node: Heading; readonly state: WalkState }): WalkState {
  const rendered = render(input.node);
  const { text } = rendered;
  const anchor = anchorFor({ node: input.node, sourcePath: input.state.sourcePath });
  const ancestors = input.state.stack.filter((frame) => frame.depth < input.node.depth);
  const parent = ancestors.at(-1);
  const headingPath = [...(parent?.headingPath ?? []), text];
  const role = roleFor(text);
  const child = node({
    anchor,
    children: [],
    headingPath,
    kind: "section",
    meta: {
      depth: input.node.depth,
    },
    role,
    text,
    textMap: rendered.points,
  });

  return {
    ...input.state,
    root: appendChild({
      node: input.state.root,
      parentId: parent?.id ?? input.state.root.id,
      child,
    }),
    stack: [
      ...ancestors,
      {
        id: child.id,
        depth: input.node.depth,
        headingPath,
        ...(role === undefined ? {} : { role }),
      },
    ],
  };
}

function statementList(input: { readonly node: List; readonly state: WalkState }): SemanticNode {
  const inherited = context(input.state);
  const anchor = anchorFor({ node: input.node, sourcePath: input.state.sourcePath });
  const children = input.node.children.flatMap((item, index) =>
    listStatements({
      context: inherited,
      depth: 1,
      index,
      item,
    }),
  );

  return node({
    anchor,
    children,
    headingPath: inherited.headingPath,
    kind: "statementList",
    meta: listMeta(input.node),
    role: inherited.role,
    text: children.map((child) => child.text).join(" "),
  });
}

function listStatements(input: {
  readonly context: NodeContext;
  readonly depth: number;
  readonly index: number;
  readonly item: ListItem;
  readonly parent?: ListParent | undefined;
}): readonly SemanticNode[] {
  const ownItem = withoutNestedLists(input.item);
  const ownRendered = render(ownItem);
  const own =
    ownRendered.text.length === 0
      ? []
      : [
          listStatement({
            ...input,
            item: ownItem,
          }),
        ];
  const parent = own[0] === undefined ? input.parent : { id: own[0].id, text: own[0].text };
  const nested = input.item.children.filter(listNode).flatMap((list) =>
    list.children.flatMap((item, index) =>
      listStatements({
        context: input.context,
        depth: input.depth + 1,
        index,
        item,
        ...(parent === undefined ? {} : { parent }),
      }),
    ),
  );

  return [...own, ...nested];
}

function listStatement(input: {
  readonly context: NodeContext;
  readonly depth: number;
  readonly index: number;
  readonly item: ListItem;
  readonly parent?: ListParent | undefined;
}): SemanticNode {
  const rendered = render(input.item);
  const anchor = renderedAnchor({
    anchor: anchorFor({ node: input.item, sourcePath: input.context.sourcePath }),
    rendered,
  });

  return node({
    anchor,
    children: links({ node: input.item, context: input.context }),
    headingPath: input.context.headingPath,
    kind: "statement",
    meta: {
      depth: input.depth,
      ordinal: input.index + 1,
      ...(input.parent === undefined
        ? {}
        : {
            parentId: input.parent.id,
            parentText: input.parent.text,
          }),
      source: "listItem",
    },
    role: input.context.role,
    suffix: `item-${String(input.index + 1)}`,
    text: rendered.text,
    textMap: rendered.points,
  });
}

function withoutNestedLists(item: ListItem): ListItem {
  return {
    ...item,
    children: item.children.filter((child) => !listNode(child)),
  };
}

function paragraphList(input: {
  readonly node: Paragraph;
  readonly state: WalkState;
}): SemanticNode {
  const inherited = context(input.state);
  const anchor = anchorFor({ node: input.node, sourcePath: input.state.sourcePath });
  const allLinks = positionedLinks({ node: input.node, context: inherited });
  const rendered = render(input.node);
  const children = sentenceSpans({ anchor, language: input.state.language, rendered }).map(
    (sentence) => paragraphStatement({ inherited, links: allLinks, sentence }),
  );

  return node({
    anchor,
    children,
    headingPath: inherited.headingPath,
    kind: "statementList",
    meta: {
      source: "paragraph",
    },
    role: inherited.role,
    text: children.map((child) => child.text).join(" "),
  });
}

function paragraphStatement(input: {
  readonly inherited: NodeContext;
  readonly links: readonly PositionedLink[];
  readonly sentence: Sentence;
}): SemanticNode {
  return node({
    anchor: input.sentence.anchor,
    children: input.links
      .filter((link) => startsInside({ inner: link.ownership, outer: input.sentence.anchor }))
      .map((link) => link.link),
    headingPath: input.inherited.headingPath,
    kind: "statement",
    meta: {
      ordinal: input.sentence.index + 1,
      source: "paragraph",
    },
    role: input.inherited.role,
    suffix: `sentence-${String(input.sentence.index + 1)}`,
    text: input.sentence.text,
    textMap: input.sentence.points,
  });
}

function table(input: TableInput): SemanticNode {
  const anchor = anchorFor({ node: input.node, sourcePath: input.context.sourcePath });
  const columns = tableColumns(input.node);
  const [header] = input.node.children;
  const headerRows =
    header === undefined
      ? []
      : [
          tableRow({
            ...input,
            columns,
            header: true,
            index: 0,
            row: header,
          }),
        ];
  const rows = input.node.children.slice(1).map((row, index) =>
    tableRow({
      ...input,
      columns,
      header: false,
      index,
      row,
    }),
  );
  const children = [...headerRows, ...rows];

  return node({
    anchor,
    children,
    headingPath: input.context.headingPath,
    kind: "table",
    meta: {
      // Denormalized from the structural header row for quick column lookup.
      columns,
    },
    role: input.context.role,
    text: children
      .map((row) => row.text)
      .filter(Boolean)
      .join(" "),
  });
}

function tableRow(input: TableRowInput): SemanticNode {
  const anchor = anchorFor({ node: input.row, sourcePath: input.context.sourcePath });
  const cells = input.row.children.map((cell, cellIndex) =>
    tableCell({
      ...input,
      cell,
      cellIndex,
    }),
  );

  return node({
    anchor,
    children: cells,
    headingPath: input.context.headingPath,
    kind: "tableRow",
    meta: input.header
      ? {
          header: true,
        }
      : {
          row: input.index + 1,
        },
    role: input.context.role,
    suffix: input.header ? "header" : `row-${String(input.index + 1)}`,
    text: input.header
      ? cells.map((cell) => cell.text).join("; ")
      : cells.map((cell) => `${columnName(cell)}: ${cell.text}`).join("; "),
  });
}

function tableCell(input: TableCellInput): SemanticNode {
  const column = input.columns[input.cellIndex] ?? `Column ${String(input.cellIndex + 1)}`;
  const rendered = render(input.cell);
  const cells = rowCells(input);
  const anchor = renderedAnchor({
    anchor: anchorFor({ node: input.cell, sourcePath: input.context.sourcePath }),
    rendered,
  });

  return node({
    anchor,
    children: links({ node: input.cell, context: input.context }),
    headingPath: input.context.headingPath,
    kind: "tableCell",
    meta: {
      column,
      table: {
        columns: input.columns,
        ...(input.header
          ? { header: true }
          : {
              row: input.index + 1,
              rowCells: cells,
              rowValues: rowValues(cells),
            }),
      },
      ...(input.header ? { header: true } : { row: input.index + 1 }),
    },
    role: input.context.role,
    suffix: `cell-${String(input.cellIndex + 1)}`,
    text: rendered.text,
    textMap: rendered.points,
  });
}

function rowCells(input: TableCellInput): readonly DataRecord[] {
  return input.row.children.map((cell, index) => ({
    column: input.columns[index] ?? `Column ${String(index + 1)}`,
    text: render(cell).text,
  }));
}

function rowValues(cells: readonly DataRecord[]): DataRecord {
  return Object.fromEntries(
    cells.flatMap((cell) =>
      typeof cell["column"] === "string" && typeof cell["text"] === "string"
        ? [[cell["column"], cell["text"]]]
        : [],
    ),
  );
}

function links(input: {
  readonly node: Nodes;
  readonly context: NodeContext;
}): readonly SemanticNode[] {
  return [
    ...(input.node.type === "link" ? [link({ node: input.node, context: input.context })] : []),
    ...children(input.node).flatMap((child) => links({ node: child, context: input.context })),
  ];
}

function positionedLinks(input: {
  readonly node: Nodes;
  readonly context: NodeContext;
}): readonly PositionedLink[] {
  return [
    ...(input.node.type === "link"
      ? [positionedLink({ node: input.node, context: input.context })]
      : []),
    ...children(input.node).flatMap((child) =>
      positionedLinks({ node: child, context: input.context }),
    ),
  ];
}

function positionedLink(input: {
  readonly node: Link;
  readonly context: NodeContext;
}): PositionedLink {
  const child = link({ node: input.node, context: input.context });

  return {
    link: child,
    ownership: renderedAnchor({
      anchor: child.anchor,
      rendered: render(input.node),
    }),
  };
}

function link(input: { readonly node: Link; readonly context: NodeContext }): SemanticNode {
  const anchor = anchorFor({ node: input.node, sourcePath: input.context.sourcePath });
  const rendered = render(input.node);

  return node({
    anchor,
    children: [],
    headingPath: input.context.headingPath,
    kind: "link",
    meta: linkMeta(input.node),
    role: input.context.role,
    text: rendered.text,
    textMap: rendered.points,
  });
}

function append(input: { readonly state: WalkState; readonly child: SemanticNode }): WalkState {
  return {
    ...input.state,
    root: appendChild({
      node: input.state.root,
      parentId: currentParentId(input.state),
      child: input.child,
    }),
  };
}

function appendChild(input: {
  readonly node: SemanticNode;
  readonly parentId: string;
  readonly child: SemanticNode;
}): SemanticNode {
  if (input.node.id === input.parentId) {
    return {
      ...input.node,
      children: [...input.node.children, input.child],
    };
  }

  return {
    ...input.node,
    children: input.node.children.map((child) =>
      appendChild({ node: child, parentId: input.parentId, child: input.child }),
    ),
  };
}

function node(input: {
  readonly anchor: SourceAnchor;
  readonly children: readonly SemanticNode[];
  readonly headingPath: readonly string[];
  readonly kind: SemanticNode["kind"];
  readonly meta?: DataRecord | undefined;
  readonly role?: string | undefined;
  readonly suffix?: string | undefined;
  readonly text: string;
  readonly textMap?: readonly SourcePoint[] | undefined;
}): SemanticNode {
  return {
    id: id({ anchor: input.anchor, kind: input.kind, suffix: input.suffix }),
    kind: input.kind,
    anchor: input.anchor,
    headingPath: input.headingPath,
    text: input.text,
    ...(input.textMap === undefined ? {} : { textMap: input.textMap }),
    children: input.children,
    ...(input.role === undefined ? {} : { role: input.role }),
    ...(input.meta === undefined ? {} : { meta: input.meta }),
  };
}

function id(input: {
  readonly anchor: SourceAnchor;
  readonly kind: SemanticNode["kind"];
  readonly suffix?: string | undefined;
}): string {
  return [
    input.anchor.path,
    String(input.anchor.start.line),
    String(input.anchor.start.column),
    input.kind,
    input.suffix ?? "",
  ]
    .filter((part) => part.length > 0)
    .join(":");
}

function context(state: WalkState): NodeContext {
  const frame = state.stack.at(-1);

  return {
    sourcePath: state.sourcePath,
    headingPath: frame?.headingPath ?? [],
    ...(frame?.role === undefined ? {} : { role: frame.role }),
  };
}

function currentParentId(state: WalkState): string {
  return state.stack.at(-1)?.id ?? state.root.id;
}

function roleFor(text: string): string | undefined {
  const normalized = normalize(text);

  return normalized.startsWith("case:") ? "case" : roleAliases[normalized];
}

function normalize(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/gu, " ");
}

function listMeta(node: List): DataRecord {
  return {
    ordered: Boolean(node.ordered),
    ...(node.start === null || node.start === undefined ? {} : { start: node.start }),
  };
}

function linkMeta(node: Link): DataRecord {
  return {
    url: node.url,
    ...(node.title === null || node.title === undefined ? {} : { title: node.title }),
  };
}

function tableColumns(node: Table): readonly string[] {
  return node.children[0]?.children.map(nodeText) ?? [];
}

function columnName(node: SemanticNode): string {
  const value = node.meta?.["column"];

  return typeof value === "string" ? value : "";
}

function nodeText(node: Nodes): string {
  return render(node).text;
}

function sourceText(content: string): string {
  return content.trim().replace(/\s+/gu, " ");
}

function children(node: Nodes): readonly Nodes[] {
  return "children" in node && Array.isArray(node.children)
    ? (node.children as readonly Nodes[])
    : [];
}

function listNode(node: Nodes): node is List {
  return node.type === "list";
}

function documentAnchor(document: SectionizeInput["document"]): SourceAnchor {
  return {
    path: document.path,
    start: {
      line: 1,
      column: 1,
      offset: 0,
    },
    end: {
      line: countLines(document.content),
      column: lastLine(document.content).length + 1,
      offset: document.content.length,
    },
  };
}

function countLines(content: string): number {
  return content.length === 0 ? 0 : content.split(/\r\n|\r|\n/u).length;
}

function lastLine(content: string): string {
  return content.split(/\r\n|\r|\n/u).at(-1) ?? "";
}
