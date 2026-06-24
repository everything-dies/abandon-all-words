import { pathToFileURL } from "node:url";

import { expect, test } from "@playwright/test";

import { createFlat } from "./spike.js";
import { load } from "../runner/load.js";
import type { BindingBundle } from "./binding.js";
import type { Page } from "@playwright/test";
import type { ExecutionDiagnostic, SpikeAction } from "./spike.js";

const config = process.env["AAW_CONFIG"] ?? ".aaw/e2i.json";
const project = await load({ config });
const projections = createFlat({ binding: await bindingFromProject(), project });

projections.forEach((projection) => {
  const register = projection.diagnostics.some((diagnostic) => diagnostic.severity === "error")
    ? registerDiagnosticTest
    : registerWorkflowTest;

  register(projection);
});

function registerDiagnosticTest(input: { diagnostics: ExecutionDiagnostic[]; name: string }): void {
  test(input.name, () => {
    throw new Error(formatDiagnostics(input.diagnostics));
  });
}

function registerWorkflowTest(input: { actions: SpikeAction[]; name: string }): void {
  test(input.name, async ({ page }) => {
    await input.actions.reduce(
      (previous, action) => previous.then(() => dispatch({ action, page })),
      Promise.resolve(),
    );
  });
}

function formatDiagnostics(diagnostics: ExecutionDiagnostic[]): string {
  return diagnostics
    .map((diagnostic) =>
      [
        diagnostic.code,
        diagnostic.message,
        [
          diagnostic.anchor.path,
          String(diagnostic.anchor.start.line),
          String(diagnostic.anchor.start.column),
        ].join(":"),
      ].join(" — "),
    )
    .join("\n");
}

function dispatch(input: { action: SpikeAction; page: Page }): Promise<void> {
  switch (input.action.kind) {
    case "goto":
      return input.page.goto(input.action.url).then(() => undefined);
    case "click":
      return input.page.locator(input.action.selector).click();
    case "fill":
      return input.page.locator(input.action.selector).fill(input.action.value);
    case "check":
      return input.page.locator(input.action.selector).check();
    case "assertText":
      return expect(input.page.locator(input.action.selector)).toContainText(input.action.text);
  }
}

async function bindingFromProject(): Promise<BindingBundle> {
  if (project.config.binding === undefined) {
    throw new Error(`Config ${project.config.path} must declare a binding module for this runner.`);
  }

  const module = (await import(pathToFileURL(project.config.binding).href)) as {
    createFlatBinding?: BindingBundle | undefined;
  };

  if (module.createFlatBinding === undefined) {
    throw new Error(`Binding module ${project.config.binding} must export createFlatBinding.`);
  }

  return module.createFlatBinding;
}
