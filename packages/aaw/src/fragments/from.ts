import type { DataRecord } from "@aaw/core/schema/types";
import type {
  SurfaceArtifact,
  SurfaceBlock,
  SurfaceHeading,
  SurfaceListItem,
  SurfaceParagraph,
  SurfaceTable,
  SurfaceTableCell,
  SurfaceTableRow,
} from "@aaw/markdown/surface/types";

import type { FragmentArtifact, SourceFragment } from "./types.js";

type Draft = Omit<SourceFragment, "ordinal">;

type RowInput = {
  readonly table: SurfaceTable;
  readonly row: SurfaceTableRow;
  readonly index: number;
};

type CellInput = RowInput & {
  readonly cell: SurfaceTableCell;
  readonly cellIndex: number;
};

export function from(surface: SurfaceArtifact): FragmentArtifact {
  return {
    schemaVersion: "fragments/v0",
    source: surface.source,
    fragments: ordinals(surface.blocks.flatMap(block)),
  };
}

function block(value: SurfaceBlock): readonly Draft[] {
  switch (value.kind) {
    case "heading":
      return [text(value)];
    case "paragraph":
      return [text(value)];
    case "listItem":
      return [listItem(value)];
    case "table":
      return table(value);
  }
}

function text(value: SurfaceHeading | SurfaceParagraph): Draft {
  return {
    id: value.id,
    kind: value.kind,
    source: {
      anchor: value.anchor,
      text: value.text,
    },
    text: value.text,
    headingPath: value.headingPath,
    role: role(value.headingPath),
  };
}

function listItem(value: SurfaceListItem): Draft {
  return {
    id: value.id,
    kind: value.kind,
    source: {
      anchor: value.anchor,
      text: value.text,
    },
    text: value.text,
    headingPath: value.headingPath,
    role: role(value.headingPath),
    meta: {
      ordered: value.ordered,
    },
  };
}

function table(value: SurfaceTable): readonly Draft[] {
  return [
    {
      id: value.id,
      kind: "table",
      source: {
        anchor: value.anchor,
        text: header(value).join("; "),
      },
      text: header(value).join("; "),
      headingPath: value.headingPath,
      role: role(value.headingPath),
      meta: {
        columns: header(value),
      },
    },
    ...value.rows.flatMap((row, index) => rowFragments({ table: value, row, index })),
  ];
}

function rowFragments(input: RowInput): readonly Draft[] {
  return [
    {
      id: input.row.id,
      kind: "tableRow",
      source: {
        anchor: input.row.anchor,
        text: rowText(input),
      },
      text: rowText(input),
      headingPath: input.table.headingPath,
      parent: input.table.id,
      role: role(input.table.headingPath),
      meta: rowMeta(input),
    },
    ...input.row.cells.map((cell, cellIndex) => tableCell({ ...input, cell, cellIndex })),
  ];
}

function tableCell(input: CellInput): Draft {
  return {
    id: input.cell.id,
    kind: "tableCell",
    source: {
      anchor: input.cell.anchor,
      text: input.cell.text,
    },
    text: input.cell.text,
    headingPath: input.table.headingPath,
    parent: input.row.id,
    role: role(input.table.headingPath),
    meta: {
      column: column(input),
      row: input.index + 1,
      table: input.table.id,
    },
  };
}

function rowMeta(input: RowInput): DataRecord {
  return {
    columns: header(input.table),
    row: input.index + 1,
    table: input.table.id,
  };
}

function rowText(input: RowInput): string {
  return input.row.cells
    .map((cell, index) => `${column({ ...input, cellIndex: index })}: ${cell.text}`)
    .join("; ");
}

function column(input: Pick<CellInput, "cellIndex" | "table">): string {
  return input.table.header[input.cellIndex]?.text ?? `Column ${String(input.cellIndex + 1)}`;
}

function header(table: SurfaceTable): readonly string[] {
  return table.header.map((cell) => cell.text);
}

function role(headingPath: readonly string[]): string {
  return headingPath.length === 0 ? "" : roleKey(headingPath.at(-1) ?? "");
}

function roleKey(text: string): string {
  return text
    .trim()
    .replace(/([a-z\d])([A-Z])/gu, "$1-$2")
    .replace(/[\s_]+/gu, "-")
    .replace(/[^a-z\d-]/giu, "")
    .replace(/-+/gu, "-")
    .replace(/^-|-$/gu, "")
    .toLowerCase();
}

function ordinals(fragments: readonly Draft[]): readonly SourceFragment[] {
  return fragments.map((fragment, index) => ({
    ...fragment,
    ordinal: index + 1,
  }));
}
