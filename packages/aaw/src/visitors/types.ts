export const families = [
  "surface",
  "vocabulary",
  "normalize",
  "dispatch",
  "resources",
  "waits",
  "report",
] as const;

export type VisitorFamily = (typeof families)[number];

export type VisitorContext = {
  readonly state?: unknown;
  readonly meta?: unknown;
  readonly methods?: unknown;
};

export type VisitorFunction = (context: VisitorContext) => unknown;

export type VisitorGroup = Record<string, VisitorFunction>;

export type VisitorEntry = {
  readonly path: string;
  readonly group: VisitorGroup;
};

export type VisitorRegistry = Record<VisitorFamily, readonly VisitorEntry[]>;

export type CollectInput = {
  readonly roots: readonly string[];
};
