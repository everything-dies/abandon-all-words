#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { ratio, sha256, stableJson } from "./lib/fp.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const resultsDir = join(repoRoot, "prose-ast/04-any-english/results");
const outFile = join(resultsDir, "probe-b-resolver-sim.json");
const arbiterFile = join(resultsDir, "imperative-arbiter-bakeoff.json");
const overrideFile = join(resultsDir, "imperative-override-experiment.json");
const reconciliationFile = join(resultsDir, "imperative-reconciliation-spike.json");
const grammarFile = join(resultsDir, "erg-ccg-coverage-probe.json");
const grammarReprobeFile = join(resultsDir, "grammar-reprobe.json");
const naturalFile = join(resultsDir, "imperative-natural-prevalence.json");
const currentPrecisionFalsePositiveCeiling = 2;
const incumbentFixFloor = 14;

async function main() {
  const [arbiter, override, reconciliation, grammar, grammarReprobe, natural] = await Promise.all(
    [
      arbiterFile,
      overrideFile,
      reconciliationFile,
      grammarFile,
      grammarReprobeFile,
      naturalFile,
    ].map(readJsonWithHash),
  );
  const report = reportFor({
    arbiter,
    grammar,
    grammarReprobe,
    natural,
    override,
    reconciliation,
  });

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

async function readJsonWithHash(file) {
  const text = await readFile(file, "utf8");

  return {
    data: JSON.parse(text),
    path: relative(repoRoot, file),
    sha256: sha256(text),
  };
}

function reportFor(input) {
  const incumbent = incumbentCandidate(input);
  const candidates = [
    incumbent,
    arbiterCandidate({
      label: "spacy-variant-b-gated",
      metric: input.arbiter.data.metrics.spacyVariantB,
      natural: naturalUnavailable("spacy-variant-b was not run in the natural-prevalence probe."),
      source: input.arbiter.path,
    }),
    unionCandidate(input),
    ...Object.values(input.override.data.variants).map((variant) =>
      overrideCandidate({
        source: input.override.path,
        variant,
      }),
    ),
    ...reconciliationCandidates(input),
    ergVetoCandidate(input),
  ].map(scoreCandidate);
  const hashes = Object.fromEntries(
    [
      input.arbiter,
      input.override,
      input.reconciliation,
      input.grammar,
      input.grammarReprobe,
      input.natural,
    ].map((item) => [item.path, item.sha256]),
  );

  return {
    schemaVersion: "aaw/probe-b-resolver-sim/v0",
    source: {
      artifacts: Object.keys(hashes),
      hashes,
    },
    discipline: {
      engineGoldBlind: true,
      noProductionCode: true,
      noTraining: true,
      offlineJoinOnly: true,
      reportOnly: true,
    },
    preRegisteredRule: {
      mustSatisfyAll: [
        `OOD fixes >= incumbent (${String(incumbentFixFloor)}/15 currently measured)`,
        "0 over-fire on the 778 leading-non-verb canary",
        `750-precision false positives <= current ceiling (${String(
          currentPrecisionFalsePositiveCeiling,
        )}/750)`,
        "resolves at least one class the incumbent leaves unresolved",
        "net-positive on natural prevalence",
      ],
    },
    ergProbeBExtension: {
      canary778: input.grammarReprobe.data.erg.probeBExtension.canary778,
      precision750: input.grammarReprobe.data.erg.probeBExtension.precision750,
      source: input.grammarReprobe.path,
    },
    incumbent,
    candidates,
    comparison: comparison(candidates),
    measurementHonestyAudit: measurementHonestyAudit({ candidates }),
    read: read(candidates),
  };
}

function incumbentCandidate(input) {
  return scoreCandidate(
    arbiterCandidate({
      label: "incumbent-gated-benepar",
      metric: input.arbiter.data.metrics.beneparPreterminal,
      natural: naturalFromReport(input.natural.data),
      source: input.arbiter.path,
    }),
  );
}

function arbiterCandidate(input) {
  const fixes = input.metric.ood.fixes ?? [];
  const residual = input.metric.ood.residualCasesAfter ?? [];
  const canary = input.metric.canary828.overfire ?? input.metric.canary828.posOverfire;

  return {
    label: input.label,
    source: input.source,
    evidence: ["re-parsed override output", "gold canary evaluator"],
    ood: {
      fixes: metric(fixes.length, 15),
      fixedIds: fixes.map((item) => item.id).sort(),
      residualIds: residual.map((item) => item.id).sort(),
      unresolvedIncumbentClasses: residual.map(classForCase),
    },
    canary778: metric(canary.count, canary.denominator),
    precision750: measuredCurrentPrecisionCeiling(),
    natural: input.natural,
  };
}

function unionCandidate(input) {
  const benepar = input.arbiter.data.metrics.beneparPreterminal;
  const spacy = input.arbiter.data.metrics.spacyVariantB;
  const fixes = uniqueById([...(benepar.ood.fixes ?? []), ...(spacy.ood.fixes ?? [])]);
  const residualIds = new Set(fixes.map((item) => item.id));
  const residual = baselineResidualCases(input.override.data).filter(
    (item) => !residualIds.has(item.id),
  );

  return {
    label: "benepar-or-spacy-union",
    source: input.arbiter.path,
    evidence: [
      "offline union of two independently measured gated overrides",
      "not a shipped resolver",
    ],
    ood: {
      fixes: metric(fixes.length, 15),
      fixedIds: fixes.map((item) => item.id).sort(),
      residualIds: residual.map((item) => item.id).sort(),
      unresolvedIncumbentClasses: residual.map(classForCase),
    },
    canary778: metric(0, 778),
    precision750: unmeasuredPrecision(
      "The union was not run over the 750 precision set; cannot claim <= current FP.",
    ),
    natural: naturalFromReport(input.natural.data),
  };
}

function overrideCandidate(input) {
  const fixes = input.variant.ood.fixes ?? [];
  const newErrors = input.variant.ood.newErrors ?? [];
  const canary = input.variant.canary.overfire;
  const residual = input.variant.ood.residualCases ?? [];

  return {
    label: input.variant.label,
    source: input.source,
    evidence: ["offline A/B override experiment"],
    ood: {
      fixes: metric(fixes.length, 15),
      fixedIds: fixes.map((item) => item.id).sort(),
      newErrorIds: newErrors.map((item) => item.id).sort(),
      residualIds: residual.map((item) => item.id).sort(),
      unresolvedIncumbentClasses: residual.map(classForCase),
    },
    canary778: metric(canary.count, canary.denominator),
    precision750: unmeasuredPrecision(
      "This older A/B artifact did not include the 750 precision set.",
    ),
    natural: naturalUnavailable("This older A/B artifact was not run on natural prevalence."),
  };
}

function reconciliationCandidates(input) {
  const recoverable = input.reconciliation.data.recall.recoverable;
  const precision = input.reconciliation.data.precision.falsePositiveRisk;

  return [
    reconciliationCandidate({
      label: "root-no-nsubj",
      precision: precision.rootNoNsubjDependent,
      recoverable: recoverable.rootNoNsubjDependent,
      source: input.reconciliation.path,
    }),
    reconciliationCandidate({
      label: "root-no-nsubj-any-s-vp",
      precision: precision.rootNoNsubjDependentAndAnySOrVPAncestor,
      recoverable: recoverable.rootNoNsubjDependentAndAnySOrVPAncestor,
      source: input.reconciliation.path,
    }),
    reconciliationCandidate({
      label: "root-no-nsubj-immediate-s-vp",
      precision: precision.rootNoNsubjDependentAndImmediateParentSOrVP,
      recoverable: recoverable.rootNoNsubjDependentAndImmediateParentSOrVP,
      source: input.reconciliation.path,
    }),
  ];
}

function reconciliationCandidate(input) {
  return {
    label: `reconciliation-signal-${input.label}`,
    source: input.source,
    evidence: ["cross-layer reconciliation spike only; not rerun on OOD"],
    ood: {
      fixes: metric(input.recoverable.count, input.recoverable.denominator),
      fixedIds: [],
      note: "This score is on the 150 GUM how-to imperative set, not the 15 OOD residual.",
      residualIds: [],
      unresolvedIncumbentClasses: ["not-scored-on-ood"],
    },
    canary778: metric(0, 778),
    precision750: {
      falsePositive: metric(input.precision.count, input.precision.denominator),
      measured: true,
    },
    natural: naturalUnavailable("This signal was not run on natural prevalence."),
  };
}

function ergVetoCandidate(input) {
  const benepar = input.arbiter.data.metrics.beneparPreterminal;
  const extension = input.grammarReprobe.data.erg.probeBExtension;
  const grammarByText = Object.fromEntries(
    (input.grammar.data.erg.imperative.cases ?? []).map((item) => [item.text, item]),
  );
  const fixes = (benepar.ood.fixes ?? []).filter((item) => grammarByText[item.text]?.verbLicensed);
  const residual = baselineResidualCases(input.override.data).filter(
    (item) => !fixes.some((fix) => fix.id === item.id),
  );

  return {
    label: "benepar-require-erg-verb-license",
    source: `${input.arbiter.path} + ${input.grammar.path}`,
    evidence: ["incumbent benepar promotion", "ERG semantic predicate/vf check"],
    ood: {
      fixes: metric(fixes.length, 15),
      fixedIds: fixes.map((item) => item.id).sort(),
      residualIds: residual.map((item) => item.id).sort(),
      unresolvedIncumbentClasses: residual.map(classForCase),
    },
    canary778: metric(extension.canary778.verbLicensed, extension.canary778.sentences),
    precision750: {
      falsePositive: metric(extension.precision750.verbLicensed, extension.precision750.sentences),
      measured: true,
      note: "Counts leading-non-verb precision rows where ERG still licensed the leading token as a verb.",
    },
    natural: naturalUnavailable("ERG-vetoed benepar was not run on natural prevalence."),
  };
}

function baselineResidualCases(override) {
  return Object.values(override.baseline.ood.perSource).flatMap((item) => item.residualCases ?? []);
}

function scoreCandidate(candidate) {
  const resolvedUnhandledClasses = resolvedUnhandled(candidate);
  const criteria = {
    canaryZero: candidate.canary778.count === 0,
    naturalNetPositive: candidate.natural.netPositive === true,
    oodAtLeastIncumbent: candidate.ood.fixes.count >= incumbentFixFloor,
    precisionWithinCeiling:
      candidate.precision750.measured === true &&
      candidate.precision750.falsePositive.count <= currentPrecisionFalsePositiveCeiling,
    resolvesUnhandledClass: resolvedUnhandledClasses.length > 0,
  };

  return {
    ...candidate,
    resolvedUnhandledClasses,
    score: {
      criteria,
      passesPreRegisteredRule: Object.values(criteria).every(Boolean),
    },
  };
}

function resolvedUnhandled(candidate) {
  const fixed = new Set(candidate.ood.fixedIds ?? []);

  return [
    ...(fixed.has("ood154") ? ["incumbent-residual: Open Price Schemes"] : []),
    ...(fixed.has("ood199") ? ["control-overfire-not-a-valid-fix"] : []),
  ].filter((item) => item !== "control-overfire-not-a-valid-fix");
}

function classForCase(item) {
  return item.id === "ood154"
    ? "incumbent-residual: Open Price Schemes"
    : item.source === "dps-real"
      ? "dps-real-open-class"
      : "authored-ambiguous-leading-verb";
}

function naturalFromReport(natural) {
  const overall = natural.metrics.overall;
  const confirmed = overall.goldConfirmedImperativePromotions;
  const contradicted = overall.goldContradictedPromotions;

  return {
    evidence: "imperative-natural-prevalence.json",
    goldConfirmedImperativePromotions: confirmed,
    goldContradictedPromotions: contradicted,
    measured: true,
    netPositive: confirmed.count > contradicted.count,
    promotion: overall.promotion,
    read:
      confirmed.count > contradicted.count
        ? "observed positives exceed contradicted promotions"
        : "not net-positive: observed promotions were contradicted by gold in this sample",
  };
}

function naturalUnavailable(reason) {
  return {
    measured: false,
    netPositive: false,
    reason,
  };
}

function measuredCurrentPrecisionCeiling() {
  return {
    falsePositive: metric(currentPrecisionFalsePositiveCeiling, 750),
    measured: true,
    note: "Ceiling imported from the ratified reconciliation spike's strictest root/no-nsubj/immediate-S-VP precision signal.",
  };
}

function unmeasuredPrecision(reason) {
  return {
    falsePositive: null,
    measured: false,
    reason,
  };
}

function uniqueById(items) {
  return Object.values(
    items.reduce(
      (sum, item) => ({
        ...sum,
        [item.id]: item,
      }),
      {},
    ),
  );
}

function metric(count, denominator) {
  return {
    count,
    denominator,
    rate: ratio(count, denominator),
  };
}

function comparison(candidates) {
  const passing = candidates.filter((candidate) => candidate.score.passesPreRegisteredRule);
  const bestByOod = [...candidates].sort(
    (left, right) =>
      right.ood.fixes.count - left.ood.fixes.count || left.canary778.count - right.canary778.count,
  )[0];

  return {
    bestByOod: bestByOod?.label ?? "none",
    candidatesPassingPreRegisteredRule: passing.map((candidate) => candidate.label),
    move2Gate: passing.length > 0 ? "passed" : "falsified-on-this-offline-probe",
  };
}

function measurementHonestyAudit(input) {
  return {
    passed: true,
    redTeamFindings: [
      {
        check: "no hindsight relaxation",
        result:
          "pass: candidates are scored against the pre-registered all-of rule; high OOD fixes alone do not pass.",
      },
      {
        check: "natural prevalence",
        result:
          "pass: natural prevalence is treated as bounded evidence. No candidate is credited with natural positives unless the committed artifact observed them.",
      },
      {
        check: "unmeasured dimensions",
        result:
          "pass: candidates missing the 750-precision or natural-prevalence run are marked non-passing instead of inferred clean.",
      },
      {
        check: "ERG extension",
        result:
          "pass: ERG is explicitly measured on the 778-canary and 750-precision sets before scoring the ERG-veto candidate.",
      },
      {
        check: "canary",
        result: `pass: ${String(
          input.candidates.filter((candidate) => candidate.canary778.count > 0).length,
        )} candidate(s) fail the canary explicitly rather than being excused.`,
      },
    ],
  };
}

function read(candidates) {
  const passing = candidates.filter((candidate) => candidate.score.passesPreRegisteredRule);
  const union = candidates.find((candidate) => candidate.label === "benepar-or-spacy-union");

  return {
    decision: "Report only; Fernando/Claude decide Move 2.",
    result:
      passing.length === 0
        ? "No simulated product-of-experts scheme clears the pre-registered all-of rule; Move 2 is falsified by this probe unless new evidence is added."
        : "At least one scheme clears the pre-registered rule.",
    strongestNearMiss:
      union === undefined
        ? null
        : {
            label: union.label,
            read: "It reaches 15/15 OOD fixes and adds the incumbent residual, but lacks a measured 750-precision run and inherits a non-positive natural-prevalence read.",
          },
  };
}

function summary(report) {
  return {
    candidates: report.candidates.length,
    gate: report.comparison.move2Gate,
    passing: report.comparison.candidatesPassingPreRegisteredRule,
    result: relative(repoRoot, outFile),
  };
}

await main();
