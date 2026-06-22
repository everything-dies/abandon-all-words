#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  advisory,
  classification,
  evaluation,
  fragments,
  grammar,
  operations,
  runner,
  surface,
  tree,
} from "../dist/src/index.js";

const defaults = {
  advisoryMode: "artifact",
  baseUrl: undefined,
  config: ".lab/dps/.aaw/e2i.json",
  focus:
    "Suggest source-backed DPS glossary term spans. Use typed termId when a known glossary entry matches.",
  model: undefined,
  provider: "none",
  retries: undefined,
  spec: "specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  timeoutMs: undefined,
  truth: ".lab/dps/evaluation/ground-truth/create-flat.delivery-fee.terms.json",
};

const args = parseArgs(process.argv.slice(2));

const project = await runner.load({ config: args.config });
const document = await specDocument({ project, spec: args.spec });
const surfaceArtifact = surface.parse(document);
const treeArtifact = tree.sectionize({ document });
const classificationArtifact = classification.from({
  tree: treeArtifact,
  terms: project.terms,
});
const truth = await json(args.truth);
const advisoryArtifact =
  args.provider === "none"
    ? undefined
    : await advise({
        args,
        glossary: project.glossary,
        spec: surfaceArtifact,
        terms: project.terms,
        truth,
      });
const artifact = evaluation.from({
  classification: classificationArtifact,
  truth,
  ...(advisoryArtifact === undefined ? {} : { advisory: advisoryArtifact }),
});

process.stdout.write(
  `${JSON.stringify(report({ args, artifact, classificationArtifact }), null, 2)}\n`,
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

async function specDocument(input) {
  const root = input.project.config.specs[0];

  if (root === undefined) {
    throw new Error("Expected at least one specs root in the DPS config.");
  }

  const filePath = path.join(root, input.spec.replace(/^specs\//u, ""));
  const content = await readFile(filePath, "utf8");

  return {
    path: input.spec,
    content,
  };
}

async function advise(input) {
  if (input.args.advisoryMode === "compact-operations") {
    return compactOperationAdvise(input);
  }

  const provider = advisory.from({
    provider: input.args.provider,
    ...(input.args.model === undefined ? {} : { model: input.args.model }),
    ...(input.args.baseUrl === undefined ? {} : { baseUrl: input.args.baseUrl }),
    ...(input.args.retries === undefined ? {} : { retries: number(input.args.retries) }),
    ...(input.args.timeoutMs === undefined ? {} : { timeoutMs: number(input.args.timeoutMs) }),
  });
  const fragmentArtifact = fragments.from(input.spec);
  const grammarArtifact = grammar.analyze(fragmentArtifact);
  const result = await provider.suggest({
    fragments: fragmentArtifact,
    grammar: grammarArtifact,
    glossary: input.glossary.map(fragments.from),
    terms: input.terms,
    focus: input.args.focus,
  });

  return advisory.artifact({
    provider: provider.provider,
    result,
  });
}

async function compactOperationAdvise(input) {
  if (input.args.provider !== "ollama") {
    throw new Error("Compact operation advisory currently supports --provider ollama only.");
  }

  const model = input.args.model ?? advisory.model({ provider: "ollama" });
  const response = await requestOllama({
    baseUrl: input.args.baseUrl ?? advisory.baseUrl(),
    model,
    payload: compactPayload({
      focus: input.args.focus,
      truth: input.truth,
    }),
    timeoutMs: input.args.timeoutMs === undefined ? 30_000 : number(input.args.timeoutMs),
  });

  return response.ok
    ? compactArtifact({
        model,
        result: response.value,
        truth: input.truth,
      })
    : compactFailureArtifact({
        code: response.code,
        message: response.message,
        model,
      });
}

function compactPayload(input) {
  return {
    task: "Classify operation meanings for known Human Spec units.",
    constraints: [
      "Return only JSON that matches the schema.",
      "Classify each unit independently.",
      "Use operationIds only from operationVocabulary.",
      "Do not invent operationIds.",
      "Use an empty operationIds array when the unit carries no operation.",
      "Do not explain your answer.",
    ],
    focus: input.focus ?? "",
    operationVocabulary: operations.vocabulary.map((operation) => ({
      id: operation.id,
      category: operation.category,
      description: operation.description,
      forms: operation.forms,
    })),
    units: input.truth.labels
      .filter((label) => label.kind === "operation")
      .map((label) => ({
        unitId: label.id,
        text: label.source.text,
        source: label.source.anchor,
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
              "You are a strict JSON classifier for operation labels.",
              "Return compact operation classifications only.",
            ].join("\n"),
          },
          {
            role: "user",
            content: JSON.stringify(input.payload, null, 2),
          },
        ],
        stream: false,
        format: compactSchema(),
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
        code: "advisory.provider.http",
        message: `The ollama compact operation provider returned HTTP ${String(response.status)}.`,
      };
    }

    return parseCompactResponse(await response.json());
  } catch (error) {
    return {
      ok: false,
      code:
        error instanceof DOMException && error.name === "AbortError"
          ? "advisory.provider.timeout"
          : "advisory.provider.unavailable",
      message:
        error instanceof DOMException && error.name === "AbortError"
          ? `The ollama compact operation provider timed out after ${String(input.timeoutMs)}ms.`
          : "The ollama compact operation provider is unavailable.",
    };
  } finally {
    clearTimeout(id);
  }
}

function compactSchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: ["results"],
    properties: {
      results: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["unitId", "operationIds"],
          properties: {
            unitId: {
              type: "string",
            },
            operationIds: {
              type: "array",
              items: {
                enum: operations.ids,
              },
            },
          },
        },
      },
    },
  };
}

function parseCompactResponse(value) {
  const content = value?.message?.content;

  if (typeof content !== "string") {
    return {
      ok: false,
      code: "advisory.response.malformed",
      message: "The ollama compact operation provider returned no message content.",
    };
  }

  try {
    const parsed = JSON.parse(content);

    return compactValid(parsed)
      ? {
          ok: true,
          value: parsed,
        }
      : {
          ok: false,
          code: "advisory.response.malformed",
          message: "The ollama compact operation provider returned invalid compact JSON.",
        };
  } catch {
    return {
      ok: false,
      code: "advisory.response.malformed",
      message: "The ollama compact operation provider returned malformed JSON.",
    };
  }
}

function compactValid(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    Array.isArray(value.results) &&
    value.results.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.unitId === "string" &&
        Array.isArray(item.operationIds) &&
        item.operationIds.every((id) => operations.ids.includes(id)),
    )
  );
}

function compactArtifact(input) {
  const labels = new Map(
    input.truth.labels
      .filter((label) => label.kind === "operation")
      .map((label) => [label.id, label]),
  );
  const results = input.result.results.filter((item) => labels.has(item.unitId));
  const suggestions = results.flatMap((item) => {
    const label = labels.get(item.unitId);

    return label === undefined
      ? []
      : item.operationIds.map((operationId, index) => ({
          id: `compact-operation-${item.unitId}-${String(index + 1)}`,
          kind: "operation",
          fragment: item.unitId,
          node: item.unitId,
          source: label.source,
          sourceText: label.source.text,
          confidence: 1,
          operationId,
          title: `Compact operation ${operationId}`,
          rationale: "Compact operation classifier selected this operation for the labeled unit.",
          details: [],
          alternatives: [],
        }));
  });
  const unknownUnitDiagnostics = input.result.results
    .filter((item) => !labels.has(item.unitId))
    .map((item) => ({
      severity: "warning",
      code: "advisory.compact_operation.unknown_unit",
      message: `The compact operation provider returned unknown unitId "${item.unitId}".`,
      fragment: item.unitId,
    }));

  return {
    schemaVersion: "advisory/v0",
    provider: {
      name: "ollama-compact-operations",
      model: input.model,
    },
    suggestions,
    diagnostics: unknownUnitDiagnostics,
  };
}

function compactFailureArtifact(input) {
  return {
    schemaVersion: "advisory/v0",
    provider: {
      name: "ollama-compact-operations",
      model: input.model,
    },
    suggestions: [],
    diagnostics: [
      {
        severity: "warning",
        code: input.code,
        message: input.message,
        fragment: "",
      },
    ],
  };
}

function number(value) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new Error(`Expected a number, received "${String(value)}".`);
  }

  return parsed;
}

async function json(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

function report(input) {
  return {
    sample: {
      spec: input.args.spec,
      truth: input.args.truth,
      provider: input.args.provider,
      ...(input.args.model === undefined ? {} : { model: input.args.model }),
    },
    classified: {
      nodes: input.classificationArtifact.nodes.length,
      spans: input.classificationArtifact.spans.length,
      diagnostics: input.classificationArtifact.diagnostics.length,
    },
    summary: input.artifact.summary,
    diagnostics: input.artifact.diagnostics,
    outcomes: input.artifact.outcomes.map(outcome),
  };
}

function outcome(value) {
  return {
    id: value.id,
    kind: value.kind,
    text: value.source.text,
    line: value.source.anchor.start.line,
    expected: [...value.expectedOperationIds, ...value.expectedTermIds],
    expectedOperationIds: value.expectedOperationIds,
    expectedTermIds: value.expectedTermIds,
    agreement: value.agreement,
    deterministic: prediction(value.deterministic),
    ...(value.advisory === undefined ? {} : { advisory: prediction(value.advisory) }),
  };
}

function prediction(value) {
  return {
    status: value.status,
    operationIds: value.operationIds,
    termIds: value.termIds,
    unresolved: value.unresolved,
    extra: [...value.extraOperationIds, ...value.extraTermIds],
    missing: [...value.missingOperationIds, ...value.missingTermIds],
    extraOperationIds: value.extraOperationIds,
    extraTermIds: value.extraTermIds,
    missingOperationIds: value.missingOperationIds,
    missingTermIds: value.missingTermIds,
    partialOperationIds: value.partialOperationIds,
  };
}
