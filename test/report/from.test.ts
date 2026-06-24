import assert from "node:assert/strict";
import test from "node:test";

import { from as reportFrom, run as reportRun } from "../../src/report/from.js";
import { terminal } from "../../src/report/render.js";
import type { ExecutionProgram } from "../../src/execution/effect-program.js";

void test("report derives rollup, lineage ids, trace deltas, and owner diagnostics from outcomes", () => {
  const report = reportFrom({
    program: executionProgram(),
    specId: "specs/create-flat.spec.md",
  });

  assert.deepEqual(report.rollup, {
    ambiguous: 0,
    blocked: 1,
    failed: 1,
    passed: 1,
    skipped: 0,
  });
  assert.equal(report.specs[0]?.outcomes[0]?.lineageId, "Starting point/s1");
  assert.equal(report.specs[0]?.outcomes[0]?.section, "Starting point");
  assert.deepEqual(report.specs[0]?.outcomes[0]?.traceDelta, ["seed: local delta"]);
  assert.equal(report.specs[0]?.outcomes[1]?.lineageId, "Expected outcome/s2");
  assert.deepEqual(report.specs[0]?.outcomes[1]?.traceDelta, ["world: missing"]);
  assert.deepEqual(report.specs[0]?.outcomes[2]?.blockedBy, ["s2"]);
  assert.deepEqual(
    report.diagnostics.dev.map((diagnostic) => diagnostic.code),
    ["world.referent.missing", "execution.dependency.blocked"],
  );
  assert.deepEqual(report.diagnostics.author, []);
  assert.deepEqual(report.diagnostics.product, []);
  assert.deepEqual(report.diagnostics["dialect-data"], []);
});

void test("report run is the public report-building alias", () => {
  assert.deepEqual(
    reportRun({
      program: executionProgram(),
      specId: "specs/create-flat.spec.md",
    }),
    reportFrom({
      program: executionProgram(),
      specId: "specs/create-flat.spec.md",
    }),
  );
});

void test("report groups explicit product/author and inferred dialect-data diagnostics", () => {
  const report = reportFrom({
    program: {
      effects: [],
      outcomes: [
        {
          diagnostics: [
            {
              code: "app.assertion.failed",
              message: "The app did not show the expected value.",
              owner: "product",
              severity: "error",
            },
          ],
          nodeId: "product",
          status: "failed",
          trace: [],
        },
        {
          diagnostics: [
            {
              code: "visitor.coherence.incompatible_lineage",
              message: "Known meaning is incompatible with current lineage.",
              owner: "author",
              severity: "error",
            },
          ],
          nodeId: "author",
          status: "skipped",
          trace: [],
        },
        {
          diagnostics: [
            {
              code: "config.coverage.unbound_term",
              message: "A term has no binding.",
              severity: "warning",
            },
          ],
          nodeId: "dialect",
          status: "failed",
          trace: [],
        },
      ],
      rollup: {
        ambiguous: 0,
        blocked: 0,
        failed: 2,
        passed: 0,
        skipped: 1,
      },
    },
    specId: "owner-routing",
  });

  assert.deepEqual(
    report.diagnostics.product.map((diagnostic) => diagnostic.code),
    ["app.assertion.failed"],
  );
  assert.deepEqual(
    report.diagnostics.author.map((diagnostic) => diagnostic.code),
    ["visitor.coherence.incompatible_lineage"],
  );
  assert.deepEqual(
    report.diagnostics["dialect-data"].map((diagnostic) => diagnostic.code),
    ["config.coverage.unbound_term"],
  );
});

void test("terminal renderer prints a consumer-readable run report", () => {
  const rendered = terminal(
    reportFrom({
      program: executionProgram(),
      specId: "specs/create-flat.spec.md",
    }),
  );

  assert.match(rendered, /# AAW Report/u);
  assert.match(rendered, /rollup: passed=1 failed=1 blocked=1 skipped=0 ambiguous=0/u);
  assert.match(rendered, /spec: specs\/create-flat\.spec\.md/u);
  assert.match(rendered, /Starting point\/s1: passed/u);
  assert.match(rendered, /trace delta:\n {8}- seed: local delta/u);
  assert.match(rendered, /dev\/world\.referent\.missing: No referent is available\./u);
});

function executionProgram(): ExecutionProgram {
  return {
    effects: [
      {
        description: "seed Delivery Fee",
        steps: [
          {
            description: "seed Delivery Fee",
            kind: "action",
            order: 1,
            trace: ["seed: local delta"],
          },
        ],
      },
    ],
    outcomes: [
      {
        diagnostics: [],
        effect: {
          description: "seed Delivery Fee",
          steps: [
            {
              description: "seed Delivery Fee",
              kind: "action",
              order: 1,
              trace: ["seed: local delta"],
            },
          ],
        },
        nodeId: "s1",
        section: "Starting point",
        status: "passed",
        text: "A Delivery Fee component exists.",
        trace: ["seed: local delta"],
      },
      {
        diagnostics: [
          {
            code: "world.referent.missing",
            message: "No referent is available.",
            severity: "error",
            trace: ["world: missing"],
          },
        ],
        nodeId: "s2",
        section: "Expected outcome",
        status: "failed",
        text: "The component appears.",
        trace: ["world: missing"],
      },
      {
        blockedBy: ["s2"],
        diagnostics: [
          {
            code: "execution.dependency.blocked",
            message: "Blocked by unresolved dependency: s2.",
            severity: "error",
          },
        ],
        nodeId: "s3",
        section: "Expected outcome",
        status: "blocked",
        text: "The table contains the component.",
        trace: ["engine: blocked by s2"],
      },
    ],
    rollup: {
      ambiguous: 0,
      blocked: 1,
      failed: 1,
      passed: 1,
      skipped: 0,
    },
  };
}
