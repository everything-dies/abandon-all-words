#!/usr/bin/env node
import { readFile } from "node:fs/promises";

import { evaluation } from "../dist/src/index.js";

const defaults = {
  advisoryMode: "none",
  baseUrl: "http://localhost:11434",
  details: "summary",
  model: "llama3.1:8b",
  provider: "none",
  timeoutMs: "600000",
  truth: ".lab/dps/evaluation/ground-truth/create-flat.dependencies.json",
};

const args = parseArgs(process.argv.slice(2));
const truth = await json(args.truth);
const deterministic = evaluation.deterministicDependencies({ truth });
const advisoryResult =
  args.provider === "none"
    ? undefined
    : await compactDependencyAdvise({
        args,
        truth,
      });
const advisory = advisoryResult?.predictions;
const artifact = evaluation.dependencies({
  truth,
  deterministic,
  ...(advisory === undefined ? {} : { advisory }),
});

process.stdout.write(
  `${JSON.stringify(report({ args, artifact, advisoryResult, deterministic }), null, 2)}\n`,
);

function parseArgs(argv) {
  return argv.reduce(
    (options, item, index) =>
      item.startsWith("--")
        ? {
            ...options,
            [key(item)]: valueAt({ argv, index }),
          }
        : options,
    defaults,
  );
}

function key(value) {
  return value.slice(2).replace(/-([a-z])/gu, (_, character) => character.toUpperCase());
}

function valueAt(input) {
  const value = input.argv[input.index + 1];

  return value === undefined || value.startsWith("--") ? "true" : value;
}

async function json(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

async function compactDependencyAdvise(input) {
  if (input.args.provider !== "ollama") {
    throw new Error("Compact dependency advisory currently supports --provider ollama only.");
  }

  if (input.args.advisoryMode !== "compact-dependencies") {
    throw new Error("Dependency advisory currently requires --advisory-mode compact-dependencies.");
  }

  const response = await requestOllama({
    baseUrl: input.args.baseUrl,
    model: input.args.model,
    payload: compactPayload(input.truth),
    timeoutMs: number(input.args.timeoutMs),
  });

  return response.ok
    ? {
        predictions: response.value,
        status: "ok",
      }
    : {
        predictions: [],
        status: response.status,
      };
}

function compactPayload(truth) {
  return {
    task: "Infer sparse dependency edges between known Human Spec units.",
    constraints: [
      "Return only JSON that matches the schema.",
      "Use only unit IDs from units.",
      "Use only edge kinds from edgeKinds.",
      "Read the unit text and operation IDs semantically before choosing an edge.",
      "Do not pair units because their IDs are adjacent.",
      "Do not pair units only because they appear near each other in the source.",
      "Do not label every chronological adjacency.",
      "Add only edges that matter to an executor, normalizer, or test generator.",
      "Direction: from is the dependent/consumer/guarded/later unit; to is the prerequisite/provider/guard/context/earlier unit.",
      "Every edge must include a short reason explaining why from depends on to.",
    ],
    edgeKindMeanings: {
      after: "from should happen or be checked after to.",
      requires: "from is only meaningful or valid if to is true or established.",
      waitsFor: "from must wait for to to finish or appear.",
      uses: "from consumes data, state, or a value provided by to.",
      guards: "to is a condition that controls whether from applies.",
    },
    edgeKinds: truth.edgeKinds,
    workedExample: {
      units: [
        {
          id: "example-001",
          text: "Enter a delivery address.",
          operationIds: ["write"],
        },
        {
          id: "example-002",
          text: "The Delivery Fee appears after the address is accepted.",
          operationIds: ["appear"],
        },
        {
          id: "example-003",
          text: "The vendor name is visible.",
          operationIds: ["appear"],
        },
      ],
      dependencies: [
        {
          from: "example-002",
          to: "example-001",
          kind: "after",
          reason: "The fee appearance depends on entering and accepting the address.",
        },
      ],
      note: "No edge is added for example-003 because it has no semantic dependency on the other units.",
    },
    units: truth.units.map((unit) => ({
      id: unit.id,
      text: unit.text,
      operationIds: unit.operationIds,
    })),
  };
}

async function requestOllama(input) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), input.timeoutMs);

  try {
    const response = await fetch(`${input.baseUrl.replace(/\/+$/u, "")}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: input.model,
        messages: [
          {
            role: "system",
            content: [
              "You are a strict JSON classifier for dependency edges.",
              "Return compact dependency classifications only.",
            ].join("\n"),
          },
          {
            role: "user",
            content: JSON.stringify(input.payload, null, 2),
          },
        ],
        stream: false,
        format: compactSchema(input.payload),
        options: {
          num_predict: 4096,
          temperature: 0,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        status: "provider-error",
        value: [],
      };
    }

    return parseCompactResponse({
      response: await response.json(),
      truth: input.payload,
    });
  } catch {
    return {
      ok: false,
      status: "provider-error",
      value: [],
    };
  } finally {
    clearTimeout(id);
  }
}

function compactSchema(payload) {
  return {
    type: "object",
    additionalProperties: false,
    required: ["dependencies"],
    properties: {
      dependencies: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["from", "to", "kind", "reason"],
          properties: {
            from: {
              enum: payload.units.map((unit) => unit.id),
            },
            to: {
              enum: payload.units.map((unit) => unit.id),
            },
            kind: {
              enum: payload.edgeKinds,
            },
            reason: {
              type: "string",
            },
          },
        },
      },
    },
  };
}

function parseCompactResponse(input) {
  const content = input.response?.message?.content;

  if (typeof content !== "string") {
    return {
      ok: false,
      status: "malformed-response",
      value: [],
    };
  }

  try {
    const parsed = JSON.parse(content);

    return compactValid({ value: parsed, truth: input.truth })
      ? {
          ok: true,
          status: "ok",
          value: parsed.dependencies,
        }
      : {
          ok: false,
          status: "schema-invalid",
          value: [],
        };
  } catch {
    return {
      ok: false,
      status: "malformed-response",
      value: [],
    };
  }
}

function compactValid(input) {
  const unitIds = input.truth.units.map((unit) => unit.id);

  return (
    typeof input.value === "object" &&
    input.value !== null &&
    Array.isArray(input.value.dependencies) &&
    input.value.dependencies.every(
      (dependency) =>
        typeof dependency === "object" &&
        dependency !== null &&
        unitIds.includes(dependency.from) &&
        unitIds.includes(dependency.to) &&
        input.truth.edgeKinds.includes(dependency.kind) &&
        typeof dependency.reason === "string",
    )
  );
}

function number(value) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new Error(`Expected a number, received "${String(value)}".`);
  }

  return parsed;
}

function report(input) {
  const base = {
    sample: {
      truth: input.args.truth,
      provider: input.args.provider,
      ...(input.args.provider === "none" ? {} : { model: input.args.model }),
      ...(input.advisoryResult === undefined
        ? {}
        : { advisoryStatus: input.advisoryResult.status }),
    },
    summary: input.artifact.summary,
  };

  if (input.args.details === "full") {
    return {
      ...base,
      predicted: predicted(input),
      outcomes: input.artifact.outcomes,
    };
  }

  if (input.args.details === "predictions") {
    return {
      ...base,
      predicted: predicted(input),
    };
  }

  return base;
}

function predicted(input) {
  return {
    deterministic: input.deterministic,
    ...(input.advisoryResult === undefined ? {} : { advisory: input.advisoryResult.predictions }),
  };
}
