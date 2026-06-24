import assert from "node:assert/strict";
import test from "node:test";

import {
  executionProgramFromOutcomes,
  executionProgramFromVisitorFold,
  outcomeFromActionResult,
} from "../../src/execution/effect-program.js";
import type { VisitorFoldResult } from "../../src/semantics/visitor-fold-prototype.js";

void test("effect program derives effects and rollup from uniform outcomes", () => {
  const passed = outcomeFromActionResult({
    nodeId: "n1",
    result: {
      description: "query then act",
      steps: [
        {
          description: "read runtime value",
          kind: "query",
          order: 1,
          trace: ["query: read runtime value"],
        },
        {
          description: "apply runtime value",
          kind: "action",
          order: 2,
          trace: ["action: apply runtime value"],
        },
      ],
      trace: [],
    },
  });
  const skipped = outcomeFromActionResult({
    nodeId: "n2",
    result: {
      description: "guard skipped",
      status: "skipped",
      steps: [],
      trace: ["guard: skipped"],
    },
  });
  const program = executionProgramFromOutcomes([passed, skipped]);

  assert.equal(program.rollup.passed, 1);
  assert.equal(program.rollup.skipped, 1);
  assert.equal(program.effects.length, 1);
  assert.deepEqual(
    program.effects[0]?.steps.map((step) => step.kind),
    ["query", "action"],
  );
  assert.deepEqual(passed.trace, ["query: read runtime value", "action: apply runtime value"]);
});

void test("effect program can adapt the existing visitor-fold result shape", () => {
  const visitorResult: VisitorFoldResult = {
    effects: [
      {
        interaction: "assertText",
        kind: "Assertion",
        resource: {
          abstractHandle: "resource/container",
          role: "table",
          termId: "term/example",
        },
        text: "value",
      },
    ],
    outcomes: [
      {
        diagnostics: [],
        effect: {
          interaction: "assertText",
          kind: "Assertion",
          resource: {
            abstractHandle: "resource/container",
            role: "table",
            termId: "term/example",
          },
          text: "value",
        },
        nodeId: "visitor-node",
        status: "passed",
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
        nodeId: "skipped-node",
        status: "skipped-incoherent",
        trace: [],
      },
    ],
    rollup: {
      ambiguous: 0,
      blocked: 0,
      failed: 0,
      passed: 1,
      "skipped-incoherent": 1,
    },
  };
  const program = executionProgramFromVisitorFold(visitorResult);

  assert.equal(program.rollup.passed, 1);
  assert.equal(program.rollup.skipped, 1);
  assert.equal(program.effects[0]?.description, "assertText resource/container");
});
