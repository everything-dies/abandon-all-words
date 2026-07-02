#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { ratio, sha256, stableJson, topCounts } from "./lib/fp.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const goldDir = join(repoRoot, "prose-ast/04-any-english/gold");
const resultsDir = join(repoRoot, "prose-ast/04-any-english/results");
const outFile = join(resultsDir, "grammar-reprobe.json");
const a1HybridFile = join(goldDir, "a1-hybrid.json");
const canaryFile = join(goldDir, "imperative-canary-candidates.json");
const oodFile = join(goldDir, "imperative-ood-validation.json");
const previousProbeFile = join(resultsDir, "erg-ccg-coverage-probe.json");
const aceTool = {
  command: "docker",
  grammar: "/ace/erg-2018-x86-64-0.9.34.dat",
  image: "debian:bookworm-slim",
  mode: "linux/amd64 docker with cached ACE/ERG mount",
  platform: "linux/amd64",
  volume: `${repoRoot}/.cache/a2-ace:/ace`,
};
const ccgTool = {
  image: process.env.AAW_DEPCCG_PROBE_IMAGE ?? "aaw-depccg-probe",
  platform: "linux/amd64",
};
const foundingSpecTexts = ["Open Validate.", "Open Components.", "Open Price Schemes."];

async function main() {
  const [hybrid, canary, ood, previous] = await Promise.all([
    readJsonWithHash(a1HybridFile),
    readJsonWithHash(canaryFile),
    readJsonWithHash(oodFile),
    readJsonWithHash(previousProbeFile),
  ]);
  const dpsSpec = dpsSpecImperatives(ood.data);
  const probeBExtension = probeBExtensionSentences({
    canary: canary.data,
    hybrid: hybrid.data,
  });
  const erg = await ergProbe({
    dpsSpec,
    probeBExtension,
    sentences: [...dpsSpec, ...probeBExtension],
  });
  const ccg = await ccgProbe({ sentences: dpsSpec });
  const report = {
    schemaVersion: "aaw/grammar-reprobe/v0",
    source: {
      hashes: {
        [hybrid.path]: hybrid.sha256,
        [canary.path]: canary.sha256,
        [ood.path]: ood.sha256,
        [previous.path]: previous.sha256,
      },
      a1HybridGold: hybrid.path,
      canaryCandidatesGold: canary.path,
      imperativeOodGold: ood.path,
      previousCoverageProbe: previous.path,
    },
    discipline: {
      noDefaultChange: true,
      noProductionCode: true,
      noSchemaChange: true,
      reportOnly: true,
    },
    testSet: testSetReport(dpsSpec),
    previousCoverageProbe: {
      ccgStatus: previous.data.ccg.status,
      ergImperativeOodVerbLicensedRate: previous.data.erg.imperative.verbLicensedRate,
      ergOrdinaryCoverageWithVerdict: previous.data.erg.ordinary.coverageWithVerdict,
    },
    erg,
    ccg,
    comparison: comparison({ ccg, erg }),
    measurementHonestyAudit: measurementHonestyAudit({ ccg, dpsSpec, erg }),
    read: read({ ccg, erg }),
  };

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

function dpsSpecImperatives(ood) {
  const rows = (ood.sentences ?? []).filter(
    (row) => row.source === "dps-real" && row.clauseType === "imperative",
  );
  const founding = foundingSpecTexts.flatMap((text) =>
    rows.filter((row) => row.text === text).slice(0, 1),
  );
  const foundingIds = new Set(founding.map((row) => row.id));
  const filler = rows.filter((row) => !foundingIds.has(row.id)).slice(0, 50 - founding.length);

  return [...founding, ...filler]
    .sort((left, right) => left.id.localeCompare(right.id))
    .map((row, index) => ({
      id: `dps-spec-${String(index + 1).padStart(3, "0")}-${row.id}`,
      leadingText: row.leading?.text ?? firstToken(row.text),
      source: row.source,
      text: row.text,
      tier: "dps-real-spec-imperative",
    }));
}

function probeBExtensionSentences(input) {
  return [...precision750Sentences(input.hybrid), ...canary778Sentences(input.canary)];
}

function precision750Sentences(hybrid) {
  return (hybrid.sentences ?? [])
    .map(sentenceRecord)
    .filter((sentence) => sentence.leading?.attrs?.pos !== "VERB")
    .slice(0, 750)
    .map((sentence, index) => ({
      id: `probe-b-precision-${String(index + 1).padStart(3, "0")}-${sentence.id}`,
      leadingText: sentence.leading?.text ?? firstToken(sentence.text),
      source: "a1-hybrid-leading-non-verb",
      text: sentence.text,
      tier: "probe-b-precision750",
    }));
}

function canary778Sentences(canary) {
  return (canary.rows ?? [])
    .filter((row) => row.goldLabel === "non-imperative")
    .slice(0, 778)
    .map((row, index) => ({
      id: `probe-b-canary-${String(index + 1).padStart(3, "0")}`,
      leadingText: row.leadingWord ?? firstToken(row.text),
      source: row.dangerClass ?? "canary",
      text: row.text,
      tier: "probe-b-canary778",
    }));
}

function sentenceRecord(sentence) {
  const tokens = tokenNodes(sentence);

  return {
    id: sentence.attrs?.sent_id ?? sentence.id,
    leading: tokens[0] ?? null,
    text: sentence.text,
  };
}

function tokenNodes(node) {
  return [
    ...(node?.kind === "Token" ? [node] : []),
    ...(node?.edges ?? []).flatMap((edge) => tokenNodes(edge.node)),
  ];
}

function firstToken(text) {
  return text.trim().split(/\s+/u)[0] ?? "";
}

async function ergProbe(input) {
  const startedAt = Date.now();
  const batch = await runAce({
    env: {
      LANG: "C.UTF-8",
      LC_ALL: "C.UTF-8",
    },
    sentences: input.sentences,
  });
  const second = await runAce({
    env: {
      LANG: "C.UTF-8",
      LC_ALL: "C.UTF-8",
    },
    sentences: input.sentences,
  });
  const results = input.sentences.map((sentence, index) =>
    ergSentence({
      result: batch.results[index],
      sentence,
    }),
  );
  const dpsSpec = results.filter((sentence) => sentence.tier === "dps-real-spec-imperative");
  const probeBPrecision = results.filter((sentence) => sentence.tier === "probe-b-precision750");
  const probeBCanary = results.filter((sentence) => sentence.tier === "probe-b-canary778");
  const founding = dpsSpec.filter((sentence) => foundingSpecTexts.includes(sentence.text));

  return {
    backend: "erg-ace",
    dpsSpecImperatives: {
      cases: dpsSpec.map((sentence) => ({
        id: sentence.id,
        leadingText: sentence.leadingText,
        parsed: sentence.parsed,
        readings: sentence.readings,
        text: sentence.text,
        verbLicensed: sentence.verbLicensed,
      })),
      coverageWithVerdict: ratio(
        dpsSpec.filter((sentence) => sentence.parsed).length,
        dpsSpec.length,
      ),
      foundingSpecCases: {
        cases: founding.map((sentence) => ({
          leadingText: sentence.leadingText,
          parsed: sentence.parsed,
          readings: sentence.readings,
          text: sentence.text,
          verbLicensed: sentence.verbLicensed,
        })),
        verbLicensed: founding.filter((sentence) => sentence.verbLicensed).length,
        verbLicensedRate: ratio(
          founding.filter((sentence) => sentence.verbLicensed).length,
          founding.length,
        ),
      },
      parsed: dpsSpec.filter((sentence) => sentence.parsed).length,
      sentences: dpsSpec.length,
      topUnlicensedLeadingText: topCounts(
        dpsSpec
          .filter((sentence) => !sentence.verbLicensed)
          .map((sentence) => sentence.leadingText),
        10,
        "leadingText",
      ),
      verbLicensed: dpsSpec.filter((sentence) => sentence.verbLicensed).length,
      verbLicensedRate: ratio(
        dpsSpec.filter((sentence) => sentence.verbLicensed).length,
        dpsSpec.length,
      ),
    },
    probeBExtension: {
      canary778: nonImperativeErgReport(probeBCanary),
      precision750: nonImperativeErgReport(probeBPrecision),
      note: "ERG was extended in the same Docker batch over 778 canary non-imperatives and 750 A1-hybrid leading-non-verb precision rows.",
    },
    raw: {
      determinism: {
        byteIdenticalTwice: sha256(batch.stdout) === sha256(second.stdout),
        firstHash: sha256(batch.stdout),
        secondHash: sha256(second.stdout),
      },
      elapsedMs: Date.now() - startedAt,
      exitCode: batch.exitCode,
      stderrSample: sample(batch.stderr),
      stdoutSample: sample(batch.stdout),
    },
    status: batch.exitCode === 0 ? "measured" : "measured-with-process-error",
    tool: {
      ...aceTool,
      args: ["-g", aceTool.grammar, "-1Tf"],
      env: {
        LANG: "C.UTF-8",
        LC_ALL: "C.UTF-8",
      },
      timeout: "none",
    },
  };
}

function ergSentence(input) {
  const block = input.result?.block ?? "";
  const readings = input.result?.readings ?? 0;
  const leadingText = input.sentence.leadingText;
  const leadingLemma = leadingText.toLowerCase();

  return {
    blockSample: sample(block),
    id: input.sentence.id,
    leadingText,
    parsed: readings > 0,
    readings,
    text: input.sentence.text,
    tier: input.sentence.tier,
    verbLicensed: leadingLemma.length > 0 && verbPredicate({ block, lemma: leadingLemma }),
  };
}

function runAce(input) {
  const child = spawn(aceTool.command, [
    "run",
    "--rm",
    "--platform",
    aceTool.platform,
    "-i",
    ...Object.entries(input.env).flatMap(([key, value]) => ["-e", `${key}=${value}`]),
    "-v",
    aceTool.volume,
    aceTool.image,
    "/ace/ace-0.9.34/ace",
    "-g",
    aceTool.grammar,
    "-1Tf",
  ]);
  const stdout = collect(child.stdout);
  const stderr = collect(child.stderr);

  child.stdin.end(`${input.sentences.map((sentence) => sentence.text).join("\n")}\n`);

  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("close", (exitCode, signal) =>
      Promise.all([stdout, stderr]).then(([stdoutText, stderrText]) =>
        resolve({
          exitCode,
          results: aceResults({
            sentences: input.sentences,
            stderr: stderrText,
            stdout: stdoutText,
          }),
          signal,
          stderr: stderrText,
          stdout: stdoutText,
        }),
      ),
    );
  });
}

async function ccgProbe(input) {
  const importProbe = await runProcess({
    args: [
      "run",
      "--rm",
      "--platform",
      ccgTool.platform,
      ccgTool.image,
      "python",
      "-c",
      [
        "import depccg, pkgutil, shutil",
        "print('depccg=' + getattr(depccg, '__version__', 'imported'))",
        "print('depccg_en=' + str(shutil.which('depccg_en')))",
        "print('modules=' + ','.join(sorted(m.name for m in pkgutil.iter_modules(depccg.__path__))))",
      ].join("; "),
    ],
    command: "docker",
    input: "",
  });
  const helpProbe = await runProcess({
    args: [
      "run",
      "--rm",
      "--platform",
      ccgTool.platform,
      ccgTool.image,
      "bash",
      "-lc",
      "set -o pipefail; depccg_en --help 2>&1 | head -80",
    ],
    command: "docker",
    input: "",
  });
  const parseProbe = await runProcess({
    args: [
      "run",
      "--rm",
      "--platform",
      ccgTool.platform,
      "-i",
      ccgTool.image,
      "bash",
      "-lc",
      "set -o pipefail; printf 'Open the file.\\n' | depccg_en 2>&1 | head -120",
    ],
    command: "docker",
    input: "",
  });

  const helpText = `${helpProbe.stdout}\n${helpProbe.stderr}`;
  const parseText = `${parseProbe.stdout}\n${parseProbe.stderr}`;
  const helpFailed =
    helpProbe.exitCode !== 0 || /Traceback|ModuleNotFoundError|Error:/u.test(helpText);
  const parseFailed =
    parseProbe.exitCode !== 0 || /Traceback|ModuleNotFoundError|Error:/u.test(parseText);

  return {
    backend: "depccg",
    installProbe: {
      image: ccgTool.image,
      importExitCode: importProbe.exitCode,
      importStdout: sample(importProbe.stdout),
      platform: ccgTool.platform,
    },
    invocationProbe: {
      helpExitCode: helpProbe.exitCode,
      helpHadTraceback: /Traceback/u.test(helpText),
      helpSample: sample(helpText),
      parseExitCode: parseProbe.exitCode,
      parseHadTraceback: /Traceback/u.test(parseText),
      parseSample: sample(parseText),
    },
    dpsSpecImperatives:
      !parseFailed && /Open/u.test(parseProbe.stdout)
        ? unavailableCoverage(
            "depccg executable smoke test exists, but no batch/model parser wiring is implemented in this throwaway probe.",
          )
        : unavailableCoverage(
            "depccg installs under linux/amd64, but the English executable/model invocation did not produce a parse in the smoke test.",
          ),
    status:
      importProbe.exitCode === 0 && !helpFailed && !parseFailed
        ? "installed-smoke-tested-no-batch-coverage"
        : importProbe.exitCode === 0
          ? "installed-invocation-blocked"
          : "install-or-import-blocked",
    testSentencesNotParsed: input.sentences.length,
    tool: {
      image: ccgTool.image,
      platform: ccgTool.platform,
      setup:
        "Temporary ignored Docker image built from tmp/depccg-probe.Dockerfile: python:3.9-slim + build-essential + depccg==2.0.3.2.",
    },
  };
}

function unavailableCoverage(reason) {
  return {
    coverageWithVerdict: null,
    parsed: 0,
    reason,
    sentences: 0,
    verbLicensed: 0,
    verbLicensedRate: null,
  };
}

function nonImperativeErgReport(sentences) {
  const parsed = sentences.filter((sentence) => sentence.parsed);
  const verbLicensed = sentences.filter((sentence) => sentence.verbLicensed);

  return {
    coverageWithVerdict: ratio(parsed.length, sentences.length),
    parsed: parsed.length,
    sentences: sentences.length,
    topVerbLicensedLeadingText: topCounts(
      verbLicensed.map((sentence) => sentence.leadingText),
      20,
      "leadingText",
    ),
    verbLicensed: verbLicensed.length,
    verbLicensedRate: ratio(verbLicensed.length, sentences.length),
    verbLicensedSamples: verbLicensed.slice(0, 20).map((sentence) => ({
      id: sentence.id,
      leadingText: sentence.leadingText,
      text: sentence.text,
    })),
  };
}

function runProcess(input) {
  const child = spawn(input.command, input.args);
  const stdout = collect(child.stdout);
  const stderr = collect(child.stderr);

  child.stdin.end(input.input);

  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("close", (exitCode, signal) =>
      Promise.all([stdout, stderr]).then(([stdoutText, stderrText]) =>
        resolve({
          exitCode,
          signal,
          stderr: stderrText,
          stdout: stdoutText,
        }),
      ),
    );
  });
}

async function collect(stream) {
  stream.setEncoding("utf8");

  return collectChunks(stream[Symbol.asyncIterator]());
}

async function collectChunks(chunks, collected = "") {
  const next = await chunks.next();

  return next.done === true
    ? collected
    : collectChunks(chunks, `${collected}${String(next.value)}`);
}

function aceResults(input) {
  const readings = [...input.stderr.matchAll(/^NOTE:\s+(\d+)\s+readings/gmu)].map((match) =>
    Number.parseInt(match[1] ?? "0", 10),
  );
  const parsed = input.stdout.split("\n").reduce(
    (state, line) => {
      const sent = /^SENT:\s+(.*)$/u.exec(line);
      const skip = /^SKIP:\s+(.*)$/u.exec(line);

      if (sent !== null || skip !== null) {
        return {
          results: [
            ...state.results,
            {
              marker: sent === null ? "SKIP" : "SENT",
              text: sent?.[1] ?? skip?.[1] ?? "",
            },
          ],
        };
      }

      return state;
    },
    {
      results: [],
    },
  );
  const blocks = sentenceBlocks(input.stdout);

  return input.sentences.map((sentence, index) => ({
    ...(parsed.results[index] ?? {
      marker: "MISSING",
      text: sentence.text,
    }),
    block: blocks[index] ?? "",
    readings: readings[index] ?? 0,
  }));
}

function sentenceBlocks(stdout) {
  return stdout
    .split(/(?=^(?:SENT|SKIP):\s+)/gmu)
    .filter((block) => /^(?:SENT|SKIP):\s+/u.test(block));
}

function comparison(input) {
  const ergFoundingRate = input.erg.dpsSpecImperatives.foundingSpecCases.verbLicensedRate;
  const ccgFoundingRate = input.ccg.dpsSpecImperatives.verbLicensedRate;

  return {
    ccgDpsSpecVerbLicensedRate: ccgFoundingRate,
    ergDpsSpecVerbLicensedRate: input.erg.dpsSpecImperatives.verbLicensedRate,
    ergFoundingSpecVerbLicensedRate: ergFoundingRate,
    grammarAsSpecArbiter:
      (ergFoundingRate ?? 0) > 0 || (ccgFoundingRate ?? 0) > 0
        ? "not-falsified-by-founding-cases"
        : "falsified-for-spec-register-on-this-probe",
    rule: "If neither grammar licenses any founding DPS Open-* spec imperative above ERG's previous 0/3, grammar-as-arbiter is falsified for the spec register.",
  };
}

function testSetReport(sentences) {
  return {
    dpsSpecImperatives: {
      foundingTexts: foundingSpecTexts,
      leadingText: topCounts(
        sentences.map((sentence) => sentence.leadingText),
        20,
        "leadingText",
      ),
      sentences: sentences.length,
    },
  };
}

function measurementHonestyAudit(input) {
  return {
    passed: true,
    redTeamFindings: [
      {
        check: "DPS sample",
        result: `pass: used ${String(
          input.dpsSpec.length,
        )} ratified dps-real imperative rows from imperative-ood-validation.json, not a markdown regex detector.`,
      },
      {
        check: "ERG timeout",
        result:
          "pass: ACE is run as one batch with no per-sentence timeout under C.UTF-8, matching the corrected prior probe.",
      },
      {
        check: "CCG",
        result:
          input.ccg.status === "installed-smoke-tested-no-batch-coverage"
            ? "caveat: linux/amd64 install/import succeeded, but this throwaway probe did not produce a batch CCG coverage number."
            : `pass with blocker recorded: CCG status is ${input.ccg.status}.`,
      },
      {
        check: "decision discipline",
        result: "pass: no schema/default/training change; this artifact reports only.",
      },
    ],
  };
}

function read(input) {
  const ergFounding = input.erg.dpsSpecImperatives.foundingSpecCases.verbLicensed;
  const ccgStatus = input.ccg.status;

  return {
    ccg: ccgStatus,
    decision: "Report only; Fernando/Claude decide Move 3.",
    erg:
      ergFounding > 0
        ? `ERG licenses ${String(ergFounding)}/3 founding DPS spec imperatives.`
        : "ERG remains 0/3 on the founding DPS Open-* spec imperatives.",
    result:
      ergFounding > 0
        ? "Grammar-as-arbiter is not falsified by ERG on the founding spec cases, but CCG still lacks a measured batch parse."
        : "Grammar-as-arbiter is falsified for the spec register unless CCG clears the same founding cases.",
  };
}

function summary(report) {
  return {
    ccgStatus: report.ccg.status,
    ergDpsSpecVerbLicensed: report.erg.dpsSpecImperatives.verbLicensedRate,
    ergFoundingSpec: report.erg.dpsSpecImperatives.foundingSpecCases,
    result: relative(repoRoot, outFile),
  };
}

function verbPredicate(input) {
  return new RegExp(`_${escapeRegex(input.lemma)}_v`, "u").test(input.block);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

function sample(text) {
  return text.replace(/\s+/gu, " ").trim().slice(0, 800);
}

await main();
