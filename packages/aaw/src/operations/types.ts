export const operationCategories = [
  "assertion",
  "control",
  "domain",
  "file",
  "input",
  "mutation",
  "navigation",
  "state",
] as const;

export const operationIds = [
  "activate",
  "add",
  "appear",
  "apply",
  "be-active",
  "be-available",
  "be-empty",
  "be-inactive",
  "belong",
  "calculate",
  "check",
  "choose",
  "clear",
  "confirm",
  "contain",
  "create",
  "delete",
  "describe",
  "download",
  "edit",
  "exist",
  "explain",
  "fail",
  "fallback",
  "fill",
  "filter",
  "include",
  "import",
  "inspect",
  "leave",
  "load",
  "move",
  "open",
  "order",
  "override",
  "preserve",
  "provide",
  "reject",
  "remain",
  "remove",
  "reorder",
  "replace",
  "resolve",
  "retry",
  "save",
  "select",
  "set",
  "show",
  "stop",
  "succeed",
  "target",
  "toggle",
  "uncheck",
  "upload",
  "use",
  "write",
] as const;

export type OperationCategory = (typeof operationCategories)[number];

export type OperationId = (typeof operationIds)[number];

export type OperationDefinition = {
  readonly id: OperationId;
  readonly category: OperationCategory;
  readonly description: string;
  readonly forms: readonly string[];
  readonly partialGroup: string;
};

export type OperationMatch = {
  readonly operationId: OperationId;
  readonly category: OperationCategory;
  readonly confidence: 1;
  readonly end: number;
  readonly form: string;
  readonly partialGroup: string;
  readonly start: number;
  readonly text: string;
};
