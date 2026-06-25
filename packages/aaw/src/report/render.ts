import type { Report, ReportDiagnosticOwner, ReportSpec } from "./from.js";

const owners: readonly ReportDiagnosticOwner[] = ["author", "product", "dev", "dialect-data"];

export function terminal(report: Report): string {
  return [
    "# AAW Report",
    "",
    `rollup: ${renderRollup(report.rollup)}`,
    "",
    ...report.specs.flatMap(renderSpec),
    "diagnostics:",
    ...owners.flatMap((owner) => {
      const diagnostics = report.diagnostics[owner];

      return diagnostics.length === 0
        ? [`  ${owner}: 0`]
        : [
            `  ${owner}: ${String(diagnostics.length)}`,
            ...diagnostics.map((diagnostic) => `    - ${diagnostic.code}: ${diagnostic.message}`),
          ];
    }),
  ].join("\n");
}

function renderSpec(spec: ReportSpec): readonly string[] {
  return [
    `spec: ${spec.specId}`,
    `  rollup: ${renderRollup(spec.rollup)}`,
    "  outcomes:",
    ...spec.outcomes.flatMap((outcome) => [
      `    - ${outcome.lineageId}: ${outcome.status}`,
      ...(outcome.text === undefined ? [] : [`      text: ${outcome.text}`]),
      ...(outcome.effect === undefined ? [] : [`      effect: ${outcome.effect.description}`]),
      ...(outcome.traceDelta.length === 0
        ? []
        : ["      trace delta:", ...outcome.traceDelta.map((entry) => `        - ${entry}`)]),
      ...(outcome.diagnostics.length === 0
        ? []
        : [
            "      diagnostics:",
            ...outcome.diagnostics.map(
              (diagnostic) =>
                `        - ${diagnostic.owner}/${diagnostic.code}: ${diagnostic.message}`,
            ),
          ]),
    ]),
    "",
  ];
}

function renderRollup(rollup: Report["rollup"]): string {
  return [
    `passed=${String(rollup.passed)}`,
    `failed=${String(rollup.failed)}`,
    `blocked=${String(rollup.blocked)}`,
    `skipped=${String(rollup.skipped)}`,
    `ambiguous=${String(rollup.ambiguous)}`,
  ].join(" ");
}
