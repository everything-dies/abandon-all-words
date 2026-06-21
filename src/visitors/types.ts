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

export type VisitorEntry = {
  path: string;
  value: unknown;
};

export type VisitorRegistry = Record<VisitorFamily, VisitorEntry[]>;

export type CollectInput = {
  roots: string[];
};
