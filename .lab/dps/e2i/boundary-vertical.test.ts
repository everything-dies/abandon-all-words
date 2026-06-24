import { expect, test } from "@playwright/test";

import {
  runBoundaryThread,
  runBoundaryVertical,
  runConfiguredBoundaryThread,
  runMswSeededBoundaryReport,
  runMswSeededBoundaryThread,
} from "../bindings/boundary-vertical.js";

test("boundary vertical resolves a consumer-owned selector through the core Playwright world", async ({
  page,
}) => {
  const result = await runBoundaryVertical({ page });

  expect(result.description).toBe('Delivery Fee.as("container").shows("Delivery Fee")');
});

test("sentence fold threads a referent forward and records a guarded skip", async ({ page }) => {
  const result = await runBoundaryThread({ page });

  expect(result.rollup).toEqual({
    ambiguous: 0,
    blocked: 0,
    failed: 0,
    passed: 2,
    skipped: 1,
  });
  expect(result.effects.map((effect) => effect.description)).toEqual([
    "establish Delivery Fee referent",
    'Delivery Fee.as("container").shows("Delivery Fee")',
  ]);
  expect(result.outcomes.map((outcome) => outcome.status)).toEqual(["passed", "passed", "skipped"]);
  expect(result.outcomes[1]?.trace).toContain(
    "driver: locator(\"[data-testid='delivery-fee-table']\")",
  );
});

test("sentence fold fails loud when the establishing sentence is removed", async ({ page }) => {
  const result = await runBoundaryThread({
    includeEstablishingSentence: false,
    page,
  });

  expect(result.rollup.failed).toBe(1);
  expect(result.rollup.skipped).toBe(1);
  expect(result.outcomes[0]?.status).toBe("failed");
  expect(result.outcomes[0]?.diagnostics[0]?.code).toBe("world.referent.missing");
});

test("configured loader wires DPS bindings into the real world vertical", async ({ page }) => {
  const { loaded, result } = await runConfiguredBoundaryThread({ page });

  expect(loaded.drivers["dom"]?.id).toBe("playwright");
  expect(loaded.drivers["network"]?.id).toBe("msw");
  expect(loaded.specs.some((spec) => spec.endsWith("create-flat.spec.md"))).toBe(true);
  expect(loaded.glossary.map((term) => term.id)).toContain("components/delivery-fee");
  expect(
    loaded.bindings.some(
      (bindingModule) =>
        bindingModule.kind === "term" && bindingModule.termId === "components/delivery-fee",
    ),
  ).toBe(true);
  expect(
    loaded.bindings.some(
      (bindingModule) => bindingModule.kind === "particle" && bindingModule.path.includes("verbs"),
    ),
  ).toBe(true);
  expect(loaded.english.particles["verbs"]).toContain("contain");
  expect(loaded.diagnostics.filter((diagnostic) => diagnostic.severity === "error")).toEqual([]);
  expect(result.rollup).toEqual({
    ambiguous: 0,
    blocked: 0,
    failed: 0,
    passed: 2,
    skipped: 1,
  });
});

test("configured MSW seed feeds a later real DOM assertion", async ({ page }) => {
  const { result } = await runMswSeededBoundaryThread({ page });

  expect(result.rollup).toEqual({
    ambiguous: 0,
    blocked: 0,
    failed: 0,
    passed: 3,
    skipped: 0,
  });
  expect(result.effects.map((effect) => effect.description)).toEqual([
    'seed Delivery Fee component "MSW Seeded Flat DF" through MSW',
    "load Delivery Fee components from the seeded network endpoint",
    'Delivery Fee.as("container").shows("MSW Seeded Flat DF")',
  ]);
  expect(result.outcomes[0]?.trace).toContain(
    "driver: register MSW handlers through Playwright routing",
  );
  expect(result.outcomes[1]?.trace).toContain(
    "app: loadDeliveryFees(https://aaw.local/api/dps/delivery-fee-components)",
  );
});

test("configured MSW thread fails loud when the seed sentence is absent", async ({ page }) => {
  const { result } = await runMswSeededBoundaryThread({
    includeSeed: false,
    page,
  });

  expect(result.rollup).toEqual({
    ambiguous: 0,
    blocked: 2,
    failed: 0,
    passed: 0,
    skipped: 0,
  });
  expect(result.outcomes.map((outcome) => outcome.status)).toEqual(["blocked", "blocked"]);
  expect(result.outcomes[0]?.diagnostics[0]?.code).toBe("execution.dependency.blocked");
  expect(result.outcomes[0]?.blockedBy).toEqual(["msw-seed-delivery-fee"]);
  expect(result.outcomes[1]?.blockedBy).toEqual(["load-delivery-fees"]);
});

test("configured MSW run renders a terminal report with owner-routed diagnostics", async ({
  page,
}) => {
  const report = await runMswSeededBoundaryReport({ page });

  expect(report.passed.rollup).toEqual({
    ambiguous: 0,
    blocked: 0,
    failed: 0,
    passed: 3,
    skipped: 0,
  });
  expect(report.passed.specs[0]?.outcomes[0]?.traceDelta).toContain(
    "driver: register MSW handlers through Playwright routing",
  );
  expect(report.passedText).toContain("# AAW Report");
  expect(report.passedText).toContain("spec: create-flat/msw-seeded");
  expect(report.passedText).toContain("Starting point/msw-seed-delivery-fee: passed");
  expect(report.passedText).toContain("trace delta:");

  expect(report.failed.rollup).toEqual({
    ambiguous: 0,
    blocked: 2,
    failed: 0,
    passed: 0,
    skipped: 0,
  });
  expect(report.failed.diagnostics.dev.map((diagnostic) => diagnostic.code)).toEqual([
    "execution.dependency.blocked",
    "execution.dependency.blocked",
  ]);
  expect(report.failedText).toContain("diagnostics:");
  expect(report.failedText).toContain("dev: 2");
  expect(report.failedText).toContain(
    "dev/execution.dependency.blocked: Blocked by unresolved dependency: msw-seed-delivery-fee.",
  );
});
