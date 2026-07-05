# RFC-0008: Consumer Execution Boundary

> [!WARNING] Superseded / historical — see [docs/design/redesign.md](../design/redesign.md) for the
> current product model. This RFC remains as design history only.

Status: Accepted, Ergonomics Review Complete 2026-06-22

## Summary

The execution spike now proves that AAW can load a Human Spec, classify it deterministically, derive
an execution projection, and register a Playwright test in memory without generated files.

The remaining hardcoded spike behavior is exactly the consumer boundary:

- which source-backed domain target maps to which UI resource;
- which UI affordance phrases, such as "comment prompt" or "saved confirmation", map to runtime
  resources;
- which handler fulfills an accepted operation, assertion, wait, or setup intent;
- which Human Spec structures are considered projectable, such as workflow lists, field/value
  tables, and expected-outcome lists.

This RFC records the accepted public ergonomics for that boundary. Fernando reviewed the
consumer-facing shape on 2026-06-22; future changes to this surface should route through the same
ergonomics gate before they harden.

## Accepted Decisions

- Use the hybrid shape: data-first resource mappings plus handler functions for behavior and escape
  hatches.
- Keep Dialect and Binding as separate bundles. A dialect explains how to read specs; a binding
  explains how to execute against one app or environment.
- Key resource mappings by source-backed target identity plus typed resource role, such as
  `(termId, navigation)` or `(termId, table)`. Operations live in handlers, not as resource-map
  keys.
- Keep UI affordances in a separate typed namespace with explicit phrase-to-id linkage. Do not force
  UI phrases such as "comment prompt" or "saved confirmation" into the domain glossary.
- Ship optional default browser handlers. They are opt-in, overridable, and are not core product
  semantics.
- Use a selector descriptor union plus function escape hatches; do not make `data-testid` the only
  selector mechanism.
- Prefer typed/generated term-id constants over raw glossary path strings in consumer-authored
  bindings.

## Design Constraints

- Human Spec authors should not write selectors, endpoint paths, fixture names, Playwright calls, or
  MSW details.
- Canonical artifacts must not contain runtime resources. Selectors, page helpers, routes, and
  fixture handles belong to consumer-owned mappings and handlers.
- AAW core should stay domain-neutral. DPS is the reference dialect, not built-in behavior.
- The API should favor grouped exports and functions that receive one injected context object.
- The normal execution path must remain in-memory. Generated files are debug artifacts only.
- The LLM advisory layer is non-authoritative in v0. The execution boundary must work without it.

## Boundary Concepts

### Dialect

A consumer-provided set of conventions that teaches AAW how that organization writes specs. A
dialect can define section role aliases, table conventions, operation vocabulary, glossary roots,
and project-specific authoring rules. A dialect does not contain selectors or Playwright code.

### Resource Mapping

Consumer-owned technical binding from source-backed arguments to concrete runtime resources:
selectors, routes, fixtures, MSW handlers, page helpers, or domain adapters.

The important ergonomic question is what the map is keyed by. The spike suggests the first-class key
should be source-backed meaning, not English text:

- glossary `termId` or typed term-id constant;
- typed resource role, such as navigation target, field, option, table, status, or confirmation;
- optional project or page scope.

### UI Affordance

A technical or product-UI phrase that is not a durable business glossary concept, such as "comment
prompt" or "saved confirmation". These should not be forced into glossary Markdown. They need a
separate mapping surface because they are real execution targets but not domain vocabulary.

### Intent Handler

Consumer-owned runtime code that fulfills accepted source-backed meaning. A handler can use
Playwright, MSW, fixture state, API clients, file IO, or app-specific adapters, but those runtime
objects never enter canonical intent payloads.

## Example Spec Fragment

```md
## Visible workflow

- Open Price Schemes.
- Choose Components.
- Choose Delivery Fee.
- Create a new component.

| Field or option     | Value            |
| ------------------- | ---------------- |
| Base Component Name | "Sample Flat DF" |
| Flat Delivery Fee   | Checked          |
| Delivery Fee        | "2.50"           |

- Save the component.
- After the save-comment prompt appears, write "Testing flat Delivery Fee creation".
- Save the comment prompt.

## Expected outcome

- A saved confirmation appears.
- The Delivery Fee table contains "Sample Flat DF".
```

The spike currently proves that the domain pieces can be derived from classified operations,
classified term spans, and table values. The public API must decide how consumers bind those derived
pieces to runtime behavior.

## Candidate A: Declarative Resource Map

The consumer describes resources as data. AAW provides default handlers for common browser
operations such as open, choose, check, fill, save, appear, and contain.

```ts
import { termIds } from "./terms";

export const resources = {
  terms: {
    [termIds.priceScheme]: {
      navigation: { kind: "testId", value: "open-price-schemes" },
    },
    [termIds.component]: {
      navigation: { kind: "testId", value: "choose-components" },
      create: { kind: "testId", value: "create-component" },
      save: { kind: "testId", value: "save-component" },
    },
    [termIds.baseComponent]: {
      field: { kind: "testId", value: "base-component-name" },
    },
    [termIds.deliveryFee]: {
      navigation: { kind: "testId", value: "choose-delivery-fee" },
      option: { kind: "testId", value: "flat-delivery-fee" },
      field: { kind: "testId", value: "delivery-fee-value" },
      table: { kind: "testId", value: "delivery-fee-table" },
    },
  },
  affordances: {
    saveCommentPrompt: {
      phrases: ["comment prompt", "save-comment prompt"],
      resources: {
        input: { kind: "testId", value: "save-comment" },
        submit: { kind: "testId", value: "save-comment-submit" },
      },
    },
    savedConfirmation: {
      phrases: ["saved confirmation"],
      resources: {
        status: { kind: "testId", value: "saved-confirmation" },
      },
    },
  },
};
```

### Strengths

- Very approachable for teams with simple UI bindings.
- Easy to inspect, diff, and review.
- Keeps selectors out of Markdown and canonical artifacts.
- Makes the termId-based boundary explicit.

### Weaknesses

- Default handlers become a hidden product model quickly.
- Some terms need different resources depending on page, role, operation, or state.
- Complex workflows will force escape hatches or ad hoc metadata.
- It can imply AAW owns browser behavior instead of coordinating consumer behavior.

### Best Fit

Small teams, simple CRUD journeys, and early migration where selectors are the main missing piece.

## Candidate B: Handler-First

The consumer writes handlers for operation and assertion meanings. Resource lookup is just one
helper inside the injected context.

```ts
export const dispatch = {
  action: {
    open(context) {
      return context.ui.click(context.resource.term(termIds.priceScheme, "navigation"));
    },
    choose(context) {
      return context.ui.click(context.resource.target("navigation"));
    },
    create(context) {
      return context.ui.click(context.resource.target("create"));
    },
    fill(context) {
      return context.ui.fill(context.resource.target("field"), context.value.text);
    },
    check(context) {
      return context.ui.check(context.resource.target("option"));
    },
    save(context) {
      return context.ui.click(context.resource.target("save"));
    },
  },
  assertion: {
    contain(context) {
      return context.ui.expect(context.resource.target("table")).toContainText(context.value.text);
    },
    appear(context) {
      return context.ui.expect(context.resource.target("status")).toBeVisible();
    },
  },
};
```

### Strengths

- Maximum flexibility.
- Works for Playwright, MSW, fixtures, APIs, or domain adapters.
- Keeps AAW from inventing broad default browser semantics too early.
- Matches the existing visitor direction: grouped exports, one context object.

### Weaknesses

- Too much code for common cases.
- Easy to scatter resource lookup logic across handlers.
- Harder for teams to review the mapping as a concise binding table.
- Can hide simple bindings inside arbitrary code.

### Best Fit

Complex products, heavy domain adapters, non-browser fulfillment, or teams that already have page
objects and service clients.

## Candidate C: Hybrid Resources + Handlers

The consumer provides a declarative resource map for stable bindings and handler groups for
fulfillment. Handlers can use default helpers when the mapping is enough and override behavior when
needed.

```ts
import { defaultBrowserHandlers } from "aaw/execution";
import { termIds } from "./terms";

export const resources = {
  terms: {
    [termIds.priceScheme]: {
      navigation: { kind: "testId", value: "open-price-schemes" },
    },
    [termIds.component]: {
      navigation: { kind: "testId", value: "choose-components" },
      create: { kind: "testId", value: "create-component" },
      save: { kind: "testId", value: "save-component" },
    },
    [termIds.baseComponent]: {
      field: { kind: "testId", value: "base-component-name" },
    },
    [termIds.deliveryFee]: {
      navigation: { kind: "testId", value: "choose-delivery-fee" },
      option: { kind: "testId", value: "flat-delivery-fee" },
      field: { kind: "testId", value: "delivery-fee-value" },
      table: (context) =>
        context.value === undefined ? undefined : { kind: "testId", value: "delivery-fee-table" },
    },
  },
  affordances: {
    saveCommentPrompt: {
      phrases: ["comment prompt", "save-comment prompt"],
      resources: {
        input: { kind: "testId", value: "save-comment" },
        submit: { kind: "testId", value: "save-comment-submit" },
      },
    },
    savedConfirmation: {
      phrases: ["saved confirmation"],
      resources: {
        status: {
          selector: { kind: "testId", value: "saved-confirmation" },
          value: "saved",
        },
      },
    },
  },
};

export const handlers = defaultBrowserHandlers;
```

### Strengths

- Keeps the binding table reviewable while leaving behavior extensible.
- Matches the measured result: deterministic meaning is load-bearing; consumers fulfill it.
- Gives simple journeys a declarative path and complex journeys an escape path.
- Makes the public boundary visible: source meaning in, runtime behavior out.
- Avoids a single giant visitor or handler switch.

### Weaknesses

- More concepts than a pure data map.
- Needs careful naming so `resource.target("field")` is understandable and not magic.
- The first implementation must avoid baking DPS field roles into core.

### Best Fit

AAW v0. It is small enough for `create-flat`, but leaves room for MSW, fixtures, domain adapters,
and future non-Playwright fulfillment.

## Candidate D: Macro/Workflow Helpers

The consumer registers high-level domain helpers and maps source-backed meaning to those helpers.

```ts
export const workflows = {
  createDeliveryFee(context) {
    return context.pages.priceSchemes.components.deliveryFee.create({
      name: context.values.get("Base Component Name"),
      flat: context.values.checked("Flat Delivery Fee"),
      fee: context.values.get("Delivery Fee"),
      comment: context.values.get("saveCommentPrompt"),
    });
  },
};
```

### Strengths

- Ergonomic for mature applications with existing page objects.
- Reduces noisy low-level click/fill steps.
- Can make tests less brittle.

### Weaknesses

- Easy to hide too much behavior behind one helper.
- Harder to trace individual source lines to runtime actions.
- Poor first public surface because it skips the lower-level boundary we still need to learn.

### Best Fit

Later, as an optional layer over Candidate C. It should not be the first execution boundary.

## Accepted Direction

Adopt Candidate C. The exact file format and loader remain future work, but the architectural shape
is accepted.

The core public idea should be:

```text
source-backed meaning + argument role -> Resource Mapping -> Intent Handler -> runtime tool
```

The first implementation should prove the contract with `create-flat` only:

- keep the current in-memory Playwright runner;
- replace the spike-local selector map with a `.lab/dps` consumer-owned binding module;
- keep role-based resources and operation handlers separate;
- use optional default browser handlers for the simple create-flat path;
- keep the canonical artifact free of selectors and Playwright objects;
- preserve source anchors and diagnostics when a resource or handler is missing.

## Authoring Structure Contract

The spike recognizes a specific shape:

- a visible workflow section;
- a field/value table;
- an expected outcome section.

That shape is a provisional DPS dialect convention, not a core Markdown requirement. The public
contract should eventually let a dialect configure:

```ts
export const dialect = {
  sections: {
    workflow: ["Visible workflow", "Workflow", "Steps"],
    outcome: ["Expected outcome", "Expected result", "Then"],
    setup: ["Starting point", "Context", "Preconditions"],
  },
  tables: {
    fieldValue: {
      fieldColumns: ["Field", "Field or option"],
      valueColumns: ["Value"],
    },
  },
};
```

The core should consume semantic roles and table metadata; it should not care whether the user wrote
"Visible workflow" or "Steps".

## Missing Binding Behavior

The runtime must fail loudly and source-anchored when a binding is missing:

- known operation but no handler;
- known term target but no resource;
- known UI affordance but no resource;
- unsupported table shape;
- ambiguous target role, such as the same term matching both option and value field;
- handler throws or returns a typed failure.

An honest unsupported diagnostic is better than a wrong test.

## Configuration Shape Under Review

The minimal config extension might be:

```jsonc
{
  "glossary": ".lab/dps/glossary",
  "specs": ".lab/dps/specs",
  "dialect": ".lab/dps/dialect",
  "resources": ".lab/dps/resources",
  "handlers": ".lab/dps/handlers",
}
```

This is not accepted. It exists to make the surfaces explicit:

- `dialect`: authoring conventions and vocabulary extensions;
- `resources`: source-backed meaning to runtime resources;
- `handlers`: accepted intent fulfillment;
- existing `visitors`: normalization and enrichment hooks.

One open question is whether `resources` and `handlers` are separate roots or visitor export groups
under the existing visitor module system.

## Resolved Ergonomics Questions

Fernando decided these on 2026-06-22:

- Resource maps should use typed/generated term-id constants instead of raw glossary path strings in
  consumer-authored code.
- UI affordances should be lightweight typed IDs with explicit phrase mappings, separate from the
  domain glossary.
- Handlers should group by intent kind at the top level, such as `action`, `assertion`, `setup`, or
  `wait`, with operation meaning beneath.
- AAW should provide optional default browser handlers that consumers opt into and may override.
- Resources should use a small selector descriptor union plus function escape hatches, not a
  `data-testid`-only shape.
- Field/value table conventions belong in dialect configuration first, with normalization visitors
  available for advanced cases.

Deferred follow-ups:

- Page, route, or state scope for disambiguating the same term in many places.
- Generic config loading and binding file discovery.
- Coverage diagnostics for unmapped term-role and affordance-role resources.

## Non-Goals

- Do not implement the full Intent Artifact pipeline in this RFC.
- Do not design a universal selector DSL.
- Do not expose Playwright-specific types in canonical artifacts.
- Do not make LLM Advisory part of runtime acceptance.
- Do not require generated test files.
- Do not treat DPS glossary IDs as core defaults.

## Next Tracer Bullet

After this RFC is accepted:

1. Move the create-flat term/resource mapping out of `src/execution/spike.ts` and into `.lab/dps`.
2. Introduce the smallest typed resource lookup helper needed by the spike.
3. Introduce one optional default browser handler group that can drive the existing fixture.
4. Keep the Playwright runner and fixture unchanged.
5. Add a missing-resource diagnostic test.
6. Keep file-format and loader names marked experimental until the next ergonomics review accepts
   them.

The success criterion is narrow: the same create-flat Playwright test passes, but `src/execution`
contains no DPS-specific term IDs or selectors.
