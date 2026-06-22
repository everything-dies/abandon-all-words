export const schema = {
  type: "object",
  additionalProperties: false,
  required: ["schemaVersion", "provider", "suggestions", "diagnostics"],
  properties: {
    schemaVersion: {
      const: "advisory/v0",
    },
    provider: {
      type: "object",
      additionalProperties: false,
      required: ["name", "model"],
      properties: {
        name: {
          type: "string",
        },
        model: {
          type: "string",
        },
      },
    },
    suggestions: {
      type: "array",
      maxItems: 8,
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "id",
          "kind",
          "fragment",
          "node",
          "source",
          "sourceText",
          "confidence",
          "title",
          "rationale",
          "details",
          "alternatives",
        ],
        properties: {
          id: {
            type: "string",
          },
          kind: {
            enum: [
              "term",
              "operation",
              "relationship",
              "dependency",
              "intent",
              "ambiguity",
              "authoring",
            ],
          },
          fragment: {
            type: "string",
          },
          node: {
            type: "string",
          },
          source: sourceSchema(),
          sourceText: {
            type: "string",
          },
          confidence: numberSchema(),
          operationId: {
            type: "string",
          },
          termId: {
            type: "string",
          },
          title: {
            type: "string",
          },
          rationale: {
            type: "string",
          },
          details: {
            type: "array",
            maxItems: 8,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["name", "value"],
              properties: {
                name: {
                  type: "string",
                },
                value: {
                  type: "string",
                },
              },
            },
          },
          alternatives: {
            type: "array",
            maxItems: 2,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["label", "rationale", "confidence"],
              properties: {
                label: {
                  type: "string",
                },
                rationale: {
                  type: "string",
                },
                confidence: numberSchema(),
              },
            },
          },
        },
      },
    },
    diagnostics: {
      type: "array",
      maxItems: 12,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["severity", "code", "message", "fragment"],
        properties: {
          severity: {
            enum: ["info", "warning", "error"],
          },
          code: {
            type: "string",
          },
          message: {
            type: "string",
          },
          fragment: {
            type: "string",
          },
        },
      },
    },
  },
} as const;

function sourceSchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: ["anchor", "text"],
    properties: {
      anchor: {
        type: "object",
        additionalProperties: false,
        required: ["path", "start", "end"],
        properties: {
          path: {
            type: "string",
          },
          start: pointSchema(),
          end: pointSchema(),
        },
      },
      text: {
        type: "string",
      },
    },
  } as const;
}

function pointSchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: ["line", "column"],
    properties: {
      line: {
        type: "number",
      },
      column: {
        type: "number",
      },
    },
  } as const;
}

function numberSchema() {
  return {
    type: "number",
    minimum: 0,
    maximum: 1,
  } as const;
}
