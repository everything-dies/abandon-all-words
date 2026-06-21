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
  state?: unknown;
  meta?: unknown;
  methods?: unknown;
};

export type VisitorFunction = (context: VisitorContext) => unknown;

export type VisitorGroup = Record<string, VisitorFunction>;

export type VisitorEntry = {
  path: string;
  group: VisitorGroup;
};

export type VisitorRegistry = Record<VisitorFamily, VisitorEntry[]>;

export type CollectInput = {
  roots: string[];
};
