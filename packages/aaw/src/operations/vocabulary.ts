import { ascend, descend, sortWith, uniqBy } from "ramda";

import type { OperationDefinition, OperationId, OperationMatch } from "./types.js";
import { operationIds } from "./types.js";

type MatchInput = {
  readonly definition: OperationDefinition;
  readonly form: string;
  readonly text: string;
};

type ScanInput = {
  readonly text: string;
  readonly vocabulary?: readonly OperationDefinition[];
};

export const vocabulary = [
  definition({
    category: "mutation",
    description: "Enable a feature, campaign, experiment, or assignment.",
    forms: ["activate", "activates", "activated", "activating"],
    id: "activate",
    partialGroup: "enablement",
  }),
  definition({
    category: "mutation",
    description: "Add a row, filter, condition, component, or related item.",
    forms: ["add", "adds", "added", "adding"],
    id: "add",
    partialGroup: "add",
  }),
  definition({
    category: "assertion",
    description: "Assert that visible feedback or UI content appears.",
    forms: ["appear", "appears", "appeared", "appearing"],
    id: "appear",
    partialGroup: "display",
  }),
  definition({
    category: "domain",
    description: "Apply a domain rule, configuration, campaign, or co-funding effect.",
    forms: ["apply", "applies", "applied", "applying"],
    id: "apply",
    partialGroup: "apply",
  }),
  definition({
    category: "state",
    description: "State that a record, rule, or condition is active.",
    forms: ["active", "is active", "are active"],
    id: "be-active",
    partialGroup: "active",
  }),
  definition({
    category: "state",
    description: "State that a menu, layer, workflow, or detail view is available.",
    forms: ["available", "is available", "are available"],
    id: "be-available",
    partialGroup: "available",
  }),
  definition({
    category: "state",
    description: "State that a slot, row, or value is empty.",
    forms: ["empty", "is empty", "are empty"],
    id: "be-empty",
    partialGroup: "empty",
  }),
  definition({
    category: "state",
    description: "State that a record, rule, or workflow is inactive.",
    forms: ["inactive", "is inactive", "are inactive"],
    id: "be-inactive",
    partialGroup: "inactive",
  }),
  definition({
    category: "domain",
    description: "Relate an actor or record to a group, segment, hierarchy, or category.",
    forms: ["belong", "belongs", "belonged", "belonging"],
    id: "belong",
    partialGroup: "relationship",
  }),
  definition({
    category: "domain",
    description: "Calculate or recompute a derived price, configuration, or validation output.",
    forms: ["calculate", "calculates", "calculated", "calculating"],
    id: "calculate",
    partialGroup: "derive",
  }),
  definition({
    category: "input",
    description: "Check a checkbox-like option.",
    forms: ["check", "checks", "checked", "checking"],
    id: "check",
    partialGroup: "check",
  }),
  definition({
    category: "navigation",
    description: "Choose a visible menu, tab, option, or path.",
    forms: ["choose", "chooses", "chose", "chosen", "choosing"],
    id: "choose",
    partialGroup: "navigation",
  }),
  definition({
    category: "input",
    description: "Clear an input, row, selection, or existing value.",
    forms: ["clear", "clears", "cleared", "clearing"],
    id: "clear",
    partialGroup: "clear",
  }),
  definition({
    category: "assertion",
    description: "Confirm a visible or domain outcome.",
    forms: ["confirm", "confirms", "confirmed", "confirming"],
    id: "confirm",
    partialGroup: "verification",
  }),
  definition({
    category: "assertion",
    description: "Assert that a list, table, or collection contains a value.",
    forms: ["contain", "contains", "contained", "containing"],
    id: "contain",
    partialGroup: "display",
  }),
  definition({
    category: "mutation",
    description: "Create a new record, component, assignment, rule, or file.",
    forms: ["create", "creates", "created", "creating"],
    id: "create",
    partialGroup: "creation",
  }),
  definition({
    category: "mutation",
    description: "Delete an existing record, row, rule, or value.",
    forms: ["delete", "deletes", "deleted", "deleting"],
    id: "delete",
    partialGroup: "remove",
  }),
  definition({
    category: "assertion",
    description: "Describe or identify what a row, section, or value represents.",
    forms: ["describe", "describes", "described", "describing"],
    id: "describe",
    partialGroup: "explanation",
  }),
  definition({
    category: "file",
    description: "Download a file or template.",
    forms: ["download", "downloads", "downloaded", "downloading"],
    id: "download",
    partialGroup: "file-export",
  }),
  definition({
    category: "mutation",
    description: "Edit an existing record, rule, priority, or value.",
    forms: ["edit", "edits", "edited", "editing"],
    id: "edit",
    partialGroup: "mutation",
  }),
  definition({
    category: "state",
    description: "State that a record or value exists or does not exist.",
    forms: ["exist", "exists", "existed", "existing", "there is", "there is no", "has", "have"],
    id: "exist",
    partialGroup: "exist",
  }),
  definition({
    category: "assertion",
    description: "Explain an error, rejection, or diagnostic reason.",
    forms: ["explain", "explains", "explained", "explaining"],
    id: "explain",
    partialGroup: "explanation",
  }),
  definition({
    category: "assertion",
    description: "State that an operation fails.",
    forms: ["fail", "fails", "failed", "failing"],
    id: "fail",
    partialGroup: "negative-outcome",
  }),
  definition({
    category: "domain",
    description: "Fall back or fall through from one domain layer to another.",
    forms: [
      "fall back",
      "falls back",
      "fell back",
      "fallen back",
      "falling back",
      "fall through",
      "falls through",
      "fell through",
      "fallen through",
      "falling through",
      "fallthrough",
    ],
    id: "fallback",
    partialGroup: "fallback",
  }),
  definition({
    category: "input",
    description: "Fill an input or fill a domain slot from another source.",
    forms: ["fill", "fills", "filled", "filling"],
    id: "fill",
    partialGroup: "input-entry",
  }),
  definition({
    category: "input",
    description: "Filter a list, table, or vendor set.",
    forms: ["filter", "filters", "filtered", "filtering"],
    id: "filter",
    partialGroup: "filter",
  }),
  definition({
    category: "assertion",
    description: "Assert inclusion in a target set, list, row, filter, or uploaded file.",
    forms: ["include", "includes", "included", "including"],
    id: "include",
    partialGroup: "include",
  }),
  definition({
    category: "file",
    description: "Import a file or external data source.",
    forms: ["import", "imports", "imported", "importing"],
    id: "import",
    partialGroup: "file-import",
  }),
  definition({
    category: "navigation",
    description: "Inspect a details view, record, row, or derived output.",
    forms: ["inspect", "inspects", "inspected", "inspecting"],
    id: "inspect",
    partialGroup: "inspect",
  }),
  definition({
    category: "state",
    description: "Leave a slot, field, row, or value unchanged or empty.",
    forms: ["leave", "leaves", "left", "leaving"],
    id: "leave",
    partialGroup: "leave",
  }),
  definition({
    category: "domain",
    description: "Load records, details, vendors, or remote data into the app.",
    forms: ["load", "loads", "loaded", "loading"],
    id: "load",
    partialGroup: "load",
  }),
  definition({
    category: "mutation",
    description: "Move a record, priority, row, or value relative to another.",
    forms: ["move", "moves", "moved", "moving"],
    id: "move",
    partialGroup: "ordering",
  }),
  definition({
    category: "navigation",
    description: "Open a page, section, details view, file, or dialog.",
    forms: ["open", "opens", "opened", "opening"],
    id: "open",
    partialGroup: "navigation",
  }),
  definition({
    category: "assertion",
    description: "Assert or establish ordering by priority, hierarchy, or source.",
    forms: ["order", "orders", "ordered", "ordering"],
    id: "order",
    partialGroup: "ordering",
  }),
  definition({
    category: "domain",
    description: "Override one source, assignment, component, or rule with another.",
    forms: ["override", "overrides", "overrode", "overridden", "overriding"],
    id: "override",
    partialGroup: "replacement",
  }),
  definition({
    category: "domain",
    description: "Preserve a chosen value or domain rule through resolution.",
    forms: ["preserve", "preserves", "preserved", "preserving"],
    id: "preserve",
    partialGroup: "preserve",
  }),
  definition({
    category: "domain",
    description: "Provide a value, component, source, or candidate for later resolution.",
    forms: ["provide", "provides", "provided", "providing"],
    id: "provide",
    partialGroup: "provide",
  }),
  definition({
    category: "assertion",
    description: "Reject a user action, upload, value, or invalid input.",
    forms: ["reject", "rejects", "rejected", "rejecting"],
    id: "reject",
    partialGroup: "negative-outcome",
  }),
  definition({
    category: "state",
    description: "Remain in a state after an operation or resolution.",
    forms: ["remain", "remains", "remained", "remaining"],
    id: "remain",
    partialGroup: "remain",
  }),
  definition({
    category: "mutation",
    description: "Remove a row, interval, selection, rule, or value.",
    forms: ["remove", "removes", "removed", "removing"],
    id: "remove",
    partialGroup: "remove",
  }),
  definition({
    category: "mutation",
    description: "Reorder records or priority rows.",
    forms: ["reorder", "reorders", "reordered", "reordering"],
    id: "reorder",
    partialGroup: "ordering",
  }),
  definition({
    category: "domain",
    description: "Replace one source value or selected component with another.",
    forms: ["replace", "replaces", "replaced", "replacing"],
    id: "replace",
    partialGroup: "replacement",
  }),
  definition({
    category: "domain",
    description: "Resolve a final value, assignment source, or configuration.",
    forms: ["resolve", "resolves", "resolved", "resolving"],
    id: "resolve",
    partialGroup: "derive",
  }),
  definition({
    category: "control",
    description: "Retry an earlier failed operation.",
    forms: ["retry", "retries", "retried", "retrying"],
    id: "retry",
    partialGroup: "retry",
  }),
  definition({
    category: "mutation",
    description: "Save or persist a record, form, priority order, prompt, or file.",
    forms: ["save", "saves", "saved", "saving"],
    id: "save",
    partialGroup: "persist",
  }),
  definition({
    category: "input",
    description: "Select an option, row, component, value, or file.",
    forms: ["select", "selects", "selected", "selecting"],
    id: "select",
    partialGroup: "select",
  }),
  definition({
    category: "input",
    description: "Set an input, toggle, option, priority, or domain value.",
    forms: ["set", "sets", "setting"],
    id: "set",
    partialGroup: "set",
  }),
  definition({
    category: "assertion",
    description: "Show or display a value, fee, output, summary, or detail.",
    forms: ["show", "shows", "showed", "shown", "showing"],
    id: "show",
    partialGroup: "display",
  }),
  definition({
    category: "control",
    description: "Stop a running experiment, campaign, assignment, or workflow.",
    forms: ["stop", "stops", "stopped", "stopping"],
    id: "stop",
    partialGroup: "stop",
  }),
  definition({
    category: "assertion",
    description: "State that an operation succeeds.",
    forms: ["succeed", "succeeds", "succeeded", "succeeding"],
    id: "succeed",
    partialGroup: "positive-outcome",
  }),
  definition({
    category: "domain",
    description: "Target a vendor, segment, customer, zone, or date/time context.",
    forms: ["target", "targets", "targeted", "targeting"],
    id: "target",
    partialGroup: "relationship",
  }),
  definition({
    category: "input",
    description: "Toggle a binary setting on or off.",
    forms: ["toggle", "toggles", "toggled", "toggling", "turn", "turns", "turned", "turning"],
    id: "toggle",
    partialGroup: "toggle",
  }),
  definition({
    category: "input",
    description: "Uncheck a checkbox-like option.",
    forms: ["uncheck", "unchecks", "unchecked", "unchecking"],
    id: "uncheck",
    partialGroup: "uncheck",
  }),
  definition({
    category: "file",
    description: "Upload a file or template.",
    forms: ["upload", "uploads", "uploaded", "uploading"],
    id: "upload",
    partialGroup: "file-import",
  }),
  definition({
    category: "domain",
    description: "Use a selected value, component, rule, or source in a result.",
    forms: ["use", "uses", "used", "using"],
    id: "use",
    partialGroup: "use",
  }),
  definition({
    category: "input",
    description: "Write text into a prompt, comment, field, file, or note.",
    forms: ["write", "writes", "wrote", "written", "writing"],
    id: "write",
    partialGroup: "input-entry",
  }),
] as const satisfies readonly OperationDefinition[];

export const ids = operationIds;

export function find(input: { readonly id: OperationId }): OperationDefinition {
  return vocabulary.find((item) => item.id === input.id) ?? missing(input.id);
}

export function scan(input: ScanInput): readonly OperationMatch[] {
  const source = input.vocabulary ?? vocabulary;
  const matches = source.flatMap((item) =>
    item.forms.flatMap((form) => matchesFor({ definition: item, form, text: input.text })),
  );

  return sortWith(
    [
      ascend((match) => match.start),
      descend((match) => match.end - match.start),
      ascend((match) => match.operationId),
    ],
    longest(uniqBy(key, matches)),
  );
}

function definition(input: OperationDefinition): OperationDefinition {
  return input;
}

function matchesFor(input: MatchInput): readonly OperationMatch[] {
  return Array.from(input.text.matchAll(pattern(input.form))).flatMap((match) =>
    match.index === undefined
      ? []
      : [
          {
            operationId: input.definition.id,
            category: input.definition.category,
            confidence: 1,
            end: match.index + match[0].length,
            form: input.form,
            partialGroup: input.definition.partialGroup,
            start: match.index,
            text: match[0],
          },
        ],
  );
}

function pattern(form: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}_])${phrase(form)}(?![\\p{L}\\p{N}_])`, "giu");
}

function phrase(form: string): string {
  return escape(form).replace(/\s+/gu, "\\s+");
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

function key(match: OperationMatch): string {
  return [match.operationId, match.start, match.end, match.text.toLocaleLowerCase()].join(":");
}

function longest(matches: readonly OperationMatch[]): readonly OperationMatch[] {
  return sortWith(
    [ascend((match) => match.start), descend((match) => match.end - match.start)],
    matches,
  ).reduce<readonly OperationMatch[]>(
    (selected, match) =>
      selected.some((item) => overlaps({ left: item, right: match }))
        ? selected
        : [...selected, match],
    [],
  );
}

function overlaps(input: {
  readonly left: OperationMatch;
  readonly right: OperationMatch;
}): boolean {
  return input.left.start < input.right.end && input.right.start < input.left.end;
}

function missing(id: OperationId): never {
  throw new Error(`Unknown operation id: ${id}`);
}
