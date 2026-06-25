import type { Nodes } from "mdast";
import type { Point, Position } from "unist";

import type { SourceAnchor } from "@aaw/core/source/types";

import type { SourcePoint } from "./types.js";

type Entry = {
  char: string;
  point: SourcePoint;
};

export type RenderedText = {
  text: string;
  points: SourcePoint[];
};

export type SentenceSpan = {
  text: string;
  index: number;
  start: number;
  end: number;
  anchor: SourceAnchor;
  points: SourcePoint[];
};

type Segment = {
  segment: string;
  index: number;
};

type RawValueState = {
  entries: Entry[];
  point: SourcePoint;
};

export function anchorFor(input: {
  node: { position?: Position | undefined };
  sourcePath: string;
}): SourceAnchor {
  if (!input.node.position) {
    throw new Error(`Markdown node in ${input.sourcePath} is missing source position metadata.`);
  }

  return {
    path: input.sourcePath,
    start: pointFor(input.node.position.start),
    end: pointFor(input.node.position.end),
  };
}

export function render(node: Nodes): RenderedText {
  return rendered(raw(node));
}

export function renderedAnchor(input: {
  anchor: SourceAnchor;
  rendered: RenderedText;
}): SourceAnchor {
  return rangeAnchor({
    anchor: input.anchor,
    end: input.rendered.text.length,
    points: input.rendered.points,
    text: input.rendered.text,
    start: 0,
  });
}

export function rangeAnchor(input: {
  anchor: SourceAnchor;
  end: number;
  points: SourcePoint[] | undefined;
  start: number;
  text: string;
}): SourceAnchor {
  const start = input.points?.[input.start];
  const lastPoint = input.points?.[input.end - 1];
  const lastChar = input.text[input.end - 1];

  if (start === undefined || lastPoint === undefined || lastChar === undefined) {
    return input.anchor;
  }

  return {
    path: input.anchor.path,
    start,
    end: advance({ point: lastPoint, char: lastChar }),
  };
}

export function sentenceSpans(input: {
  anchor: SourceAnchor;
  language: string;
  rendered: RenderedText;
}): SentenceSpan[] {
  const segmenter = new Intl.Segmenter(input.language, { granularity: "sentence" });

  return Array.from(segmenter.segment(input.rendered.text)).flatMap((segment, index) =>
    sentenceSpan({
      anchor: input.anchor,
      index,
      rendered: input.rendered,
      segment,
    }),
  );
}

export function startsInside(input: { inner: SourceAnchor; outer: SourceAnchor }): boolean {
  return (
    compare(input.outer.start, input.inner.start) <= 0 &&
    compare(input.inner.start, input.outer.end) < 0
  );
}

export function pointFor(point: Point): SourcePoint {
  if (point.offset === undefined) {
    return {
      line: point.line,
      column: point.column,
    };
  }

  return {
    line: point.line,
    column: point.column,
    offset: point.offset,
  };
}

function sentenceSpan(input: {
  anchor: SourceAnchor;
  index: number;
  rendered: RenderedText;
  segment: Segment;
}): SentenceSpan[] {
  const bounds = trimmed({
    start: input.segment.index,
    text: input.segment.segment,
  });

  if (bounds.start >= bounds.end) {
    return [];
  }

  return [
    {
      text: input.rendered.text.slice(bounds.start, bounds.end),
      index: input.index,
      start: bounds.start,
      end: bounds.end,
      anchor: rangeAnchor({
        anchor: input.anchor,
        end: bounds.end,
        points: input.rendered.points,
        text: input.rendered.text,
        start: bounds.start,
      }),
      points: input.rendered.points.slice(bounds.start, bounds.end),
    },
  ];
}

function trimmed(input: { start: number; text: string }): { start: number; end: number } {
  const prefix = /^\s*/u.exec(input.text)?.[0].length ?? 0;
  const suffix = /\s*$/u.exec(input.text)?.[0].length ?? 0;

  return {
    start: input.start + prefix,
    end: input.start + input.text.length - suffix,
  };
}

function rendered(entries: Entry[]): RenderedText {
  const cleaned = trimRight(
    entries.reduce(append, { text: "", points: [] } satisfies RenderedText),
  );

  return cleaned;
}

function append(result: RenderedText, entry: Entry): RenderedText {
  if (/\s/u.test(entry.char)) {
    return appendSpace({ entry, result });
  }

  const previous = withoutSpaceBeforePunctuation({ char: entry.char, result });

  return {
    text: `${previous.text}${entry.char}`,
    points: [...previous.points, entry.point],
  };
}

function appendSpace(input: { entry: Entry; result: RenderedText }): RenderedText {
  if (input.result.text.length === 0 || input.result.text.endsWith(" ")) {
    return input.result;
  }

  return {
    text: `${input.result.text} `,
    points: [...input.result.points, input.entry.point],
  };
}

function withoutSpaceBeforePunctuation(input: {
  char: string;
  result: RenderedText;
}): RenderedText {
  return punctuation(input.char) && input.result.text.endsWith(" ")
    ? trimRight(input.result)
    : input.result;
}

function trimRight(value: RenderedText): RenderedText {
  return value.text.endsWith(" ")
    ? {
        text: value.text.slice(0, -1),
        points: value.points.slice(0, -1),
      }
    : value;
}

function punctuation(char: string): boolean {
  return [",", ".", ";", ":", "!", "?"].includes(char);
}

function raw(node: Nodes): Entry[] {
  if ("value" in node && typeof node.value === "string") {
    return rawValue({
      position: node.position,
      startShift: valueStartShift(node),
      value: node.value,
    });
  }

  return children(node).flatMap(raw);
}

function rawValue(input: {
  position?: Position | undefined;
  startShift?: number | undefined;
  value: string;
}): Entry[] {
  if (!input.position) {
    return [];
  }

  const start = shift({
    amount: input.startShift ?? 0,
    point: pointFor(input.position.start),
  });

  return input.value.split("").reduce<RawValueState>(
    (result, char) => ({
      entries: [
        ...result.entries,
        {
          char,
          point: result.point,
        },
      ],
      point: advance({ point: result.point, char }),
    }),
    {
      entries: [],
      point: start,
    },
  ).entries;
}

function valueStartShift(node: Nodes & { value: string }): number {
  if (node.type !== "inlineCode" || node.position === undefined) {
    return 0;
  }

  // mdast inlineCode positions include the surrounding backtick fence, but node.value does not.
  const sourceLength = positionedLength(node.position);

  if (sourceLength === undefined) {
    return 1;
  }

  const extra = sourceLength - node.value.length;

  return extra > 0 ? Math.max(1, Math.floor(extra / 2)) : 0;
}

function positionedLength(position: Position): number | undefined {
  if (position.start.offset !== undefined && position.end.offset !== undefined) {
    return position.end.offset - position.start.offset;
  }

  if (position.start.line === position.end.line) {
    return position.end.column - position.start.column;
  }

  return undefined;
}

function children(node: Nodes): Nodes[] {
  return "children" in node && Array.isArray(node.children) ? (node.children as Nodes[]) : [];
}

function shift(input: { amount: number; point: SourcePoint }): SourcePoint {
  return input.amount <= 0
    ? input.point
    : Array.from({ length: input.amount }).reduce<SourcePoint>(
        (point) => advance({ point, char: "`" }),
        input.point,
      );
}

function advance(input: { point: SourcePoint; char: string }): SourcePoint {
  return {
    line: input.char === "\n" ? input.point.line + 1 : input.point.line,
    column: input.char === "\n" ? 1 : input.point.column + 1,
    ...(input.point.offset === undefined ? {} : { offset: input.point.offset + 1 }),
  };
}

function compare(left: SourcePoint, right: SourcePoint): number {
  if (left.offset !== undefined && right.offset !== undefined) {
    return left.offset - right.offset;
  }

  if (left.line !== right.line) {
    return left.line - right.line;
  }

  return left.column - right.column;
}
