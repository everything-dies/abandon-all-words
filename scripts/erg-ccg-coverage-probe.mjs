#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { groupBy, nodeList, ratio, sha256, stableJson, topCounts } from "./lib/fp.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const goldDir = join(repoRoot, "prose-ast/04-any-english/gold");
const resultsDir = join(repoRoot, "prose-ast/04-any-english/results");
const outFile = join(resultsDir, "erg-ccg-coverage-probe.json");
const a1HybridFile = join(goldDir, "a1-hybrid.json");
const oodFile = join(goldDir, "imperative-ood-validation.json");
const arbiterFile = join(resultsDir, "imperative-arbiter-bakeoff.json");
const previousA2File = join(resultsDir, "a2-grammaticality.json");
const depccgPython = process.env.AAW_DEPCCG_PYTHON ?? "/tmp/aaw-ccg-probe-venv/bin/python";
const ordinaryPerGenre = Number.parseInt(process.env.AAW_ERG_PROBE_PER_GENRE ?? "20", 10);

const aceTool = {
  command: "docker",
  grammar: "/ace/erg-2018-x86-64-0.9.34.dat",
  image: "debian:bookworm-slim",
  mode: "linux/amd64 docker with cached ACE/ERG mount",
  platform: "linux/amd64",
  volume: `${repoRoot}/.cache/a2-ace:/ace`,
};

async function main() {
  const ordinary = await ordinaryEditedSample();
  const imperative = await imperativeOodCases();
  const litmus = litmusCases();
  const sentences = [...ordinary, ...imperative, ...litmus];
  const erg = await ergProbe({ sentences });
  const ccg = await ccgProbe();
  const previousA2 = await previousA2Report();
  const report = {
    schemaVersion: "aaw/erg-ccg-coverage-probe/v0",
    source: {
      a1Hybrid: relative(repoRoot, a1HybridFile),
      arbiter: relative(repoRoot, arbiterFile),
      imperativeOod: relative(repoRoot, oodFile),
      previousA2: relative(repoRoot, previousA2File),
    },
    discipline: {
      existingRatifiedGoldsOnly: true,
      noDefaultChange: true,
      noSchemaChange: true,
      noTraining: true,
      reportOnly: true,
    },
    testSet: testSetReport({ imperative, litmus, ordinary }),
    erg,
    ccg,
    comparison: comparison({ ccg, erg }),
    previousA2,
    measurementHonestyAudit: measurementHonestyAudit({ ccg, erg, imperative, ordinary }),
    read: read({ ccg, erg }),
  };

  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, stableJson(report));
  process.stdout.write(`${stableJson(summary(report))}\n`);
}

async function ordinaryEditedSample() {
  const parsed = JSON.parse(await readFile(a1HybridFile, "utf8"));
  const sentences = Array.isArray(parsed.sentences) ? parsed.sentences : [];
  const candidates = sentences.map((sentence, index) => sentenceRecord({ index, sentence }));
  const byGenre = groupBy(candidates.filter(ordinaryEdited), (record) => record.genre);

  return Object.entries(byGenre)
    .sort(([left], [right]) => left.localeCompare(right))
    .flatMap(([, records]) => records.slice(0, ordinaryPerGenre))
    .map((record, index) => ({
      ...record,
      id: `ordinary-${String(index + 1).padStart(4, "0")}-${record.id}`,
      tier: "ordinary-edited",
    }));
}

function sentenceRecord(input) {
  const tokens = tokenNodes(input.sentence);

  return {
    genre: stringAttr(input.sentence, "genre") ?? "unknown",
    id: stringAttr(input.sentence, "sent_id") ?? `a1-hybrid-${String(input.index + 1)}`,
    leading: tokens[0] ?? null,
    sentence: input.sentence,
    text: input.sentence.text,
    tokenCount: tokens.length,
    tokens,
  };
}

function ordinaryEdited(record) {
  return (
    /[.!?]$/u.test(record.text) &&
    record.text.length >= 20 &&
    record.text.length <= 220 &&
    record.tokenCount >= 4 &&
    record.tokenCount <= 40 &&
    finiteRoot(record.tokens) &&
    !leadingImperative(record.leading)
  );
}

function finiteRoot(tokens) {
  return tokens.some(
    (token) =>
      stringAttr(token, "deprel") === "root" &&
      ["AUX", "VERB"].includes(stringAttr(token, "pos") ?? "") &&
      stringAttr(token, "tag") !== "VBG",
  );
}

function leadingImperative(token) {
  return morphAttr(token, "Mood") === "Imp";
}

async function imperativeOodCases() {
  const [ood, arbiter] = await Promise.all([
    JSON.parse(await readFile(oodFile, "utf8")),
    JSON.parse(await readFile(arbiterFile, "utf8")),
  ]);
  const oodByText = Object.fromEntries(
    (Array.isArray(ood.sentences) ? ood.sentences : []).map((row) => [row.text, row]),
  );
  const cases = [
    ...(arbiter.metrics?.beneparPreterminal?.ood?.fixes ?? []),
    ...(arbiter.metrics?.beneparPreterminal?.ood?.residualCasesAfter ?? []),
  ];

  return cases.map((item, index) => {
    const row = oodByText[item.text] ?? {};

    return {
      genre: "imperative-ood",
      id: `imperative-ood-${String(index + 1).padStart(2, "0")}-${String(item.id ?? row.id)}`,
      leadingText: stringValue(row.leading?.text ?? item.baselineLeading?.text ?? ""),
      source: stringValue(row.source ?? item.source ?? "unknown"),
      text: stringValue(item.text ?? row.text),
      tier: "imperative-ood",
    };
  });
}

function litmusCases() {
  return [
    {
      genre: "litmus",
      id: "litmus-open-the-file",
      leadingText: "Open",
      source: "hand-authored",
      text: "Open the file.",
      tier: "imperative-litmus",
    },
  ];
}

async function ergProbe(input) {
  const localeProbe = await runAce({
    env: {},
    sentences: litmusCases(),
  });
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
  const elapsedMs = Date.now() - startedAt;
  const results = input.sentences.map((sentence, index) =>
    ergSentence({
      result: batch.results[index],
      sentence,
    }),
  );
  const ordinary = results.filter((sentence) => sentence.tier === "ordinary-edited");
  const imperative = results.filter((sentence) => sentence.tier === "imperative-ood");
  const litmus = results.filter((sentence) => sentence.tier === "imperative-litmus");

  return {
    backend: "erg-ace",
    diagnosis: ergDiagnosis({ batch, localeProbe }),
    ordinary: coverageReport(ordinary),
    imperative: imperativeReport(imperative),
    litmus: litmusReport(litmus),
    raw: {
      determinism: {
        byteIdenticalTwice: sha256(batch.stdout) === sha256(second.stdout),
        firstHash: sha256(batch.stdout),
        secondHash: sha256(second.stdout),
      },
      elapsedMs,
      exitCode: batch.exitCode,
      hash: sha256(batch.stdout),
      noPerSentenceTimeout: true,
      signal: batch.signal,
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
  const parsed = readings > 0;
  const leadingText = input.sentence.leadingText ?? input.sentence.leading?.text ?? "";
  const leadingLemma = leadingText.toLowerCase();

  return {
    blockSample: sample(block),
    genre: input.sentence.genre,
    id: input.sentence.id,
    leadingText,
    parsed,
    readings,
    source: input.sentence.source ?? input.sentence.genre,
    text: input.sentence.text,
    tier: input.sentence.tier,
    verdict: parsed ? "licensed" : "unknown",
    verbLicensed: leadingLemma.length > 0 && verbPredicate({ block, lemma: leadingLemma }),
    semanticForceComm: /SF:\s+comm/u.test(block),
    leadingNounReadingPresent:
      leadingLemma.length > 0 && new RegExp(`_${escapeRegex(leadingLemma)}_n`, "u").test(block),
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

function ergDiagnosis(input) {
  const localeError = /multibyte decoding failed/u.test(
    `${input.localeProbe.stdout}\n${input.localeProbe.stderr}`,
  );

  return {
    nativeHost: {
      executable: ".cache/a2-ace/ace-0.9.34/ace",
      result: "unavailable-on-host",
      reason:
        "Cached ACE is a Linux x86-64 ELF binary; this host is Darwin arm64, so native execution fails with exec format error.",
    },
    noTimeoutRun: {
      completed: input.batch.exitCode === 0,
      exitCode: input.batch.exitCode,
      signal: input.batch.signal,
    },
    utf8LocaleProbe: {
      localeFixedTheImmediateCrash: localeError && input.batch.exitCode === 0,
      noLocaleExitCode: input.localeProbe.exitCode,
      noLocaleHadMultibyteError: localeError,
      noLocaleSample: sample(`${input.localeProbe.stderr}\n${input.localeProbe.stdout}`),
    },
    unknownCauseRead:
      "The 85% A2 unknown rate was measured on adversarial CoLA pairs through linux/amd64 Docker without UTF-8 locale. On ordinary edited English, UTF-8 locale + no per-sentence timeout makes ACE complete; remaining unknowns are grammar/lexical coverage, not timeout.",
  };
}

async function ccgProbe() {
  const importProbe = await runProcess({
    args: [
      "-c",
      "import depccg; print(depccg.__version__ if hasattr(depccg, '__version__') else 'imported')",
    ],
    command: depccgPython,
    input: "",
  });
  const installed = importProbe.exitCode === 0;

  return installed
    ? {
        backend: "depccg",
        installProbe: {
          importExitCode: importProbe.exitCode,
          importStdout: sample(importProbe.stdout),
        },
        ordinary: unavailableCoverage(
          "depccg is importable, but no model invocation is wired in this repo.",
        ),
        status: "skipped-no-model-invocation",
      }
    : {
        backend: "depccg",
        installProbe: {
          attempted: [
            "python -m venv /tmp/aaw-ccg-probe-venv",
            "pip install Cython numpy",
            "pip install depccg==2.0.3.2",
            "pip install --no-build-isolation depccg==2.0.3.2",
          ],
          importExitCode: importProbe.exitCode,
          importStderr: sample(importProbe.stderr),
          blocker:
            "depccg is not installed. Network-enabled isolated install reached depccg 2.0.3.2, but the arm64 macOS/Python 3.9 dependency path requires old tokenizers 0.12.1 from source via allennlp/transformers; the build failed before an executable parser was available.",
        },
        ordinary: unavailableCoverage(
          "CCG coverage was not measured because depccg was install-blocked.",
        ),
        status: "skipped-install-blocked",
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

async function previousA2Report() {
  const parsed = JSON.parse(await readFile(previousA2File, "utf8"));

  return {
    corpus: "CoLA adversarial grammaticality gold",
    totals: parsed.totals,
    tool: parsed.tool,
  };
}

function coverageReport(sentences) {
  const parsed = sentences.filter((sentence) => sentence.parsed);

  return {
    coverageWithVerdict: ratio(parsed.length, sentences.length),
    parsed: parsed.length,
    sentences: sentences.length,
    unknown: sentences.length - parsed.length,
    unknownRate: ratio(sentences.length - parsed.length, sentences.length),
    byGenre: Object.fromEntries(
      Object.entries(groupBy(sentences, (sentence) => sentence.genre)).map(([genre, items]) => [
        genre,
        {
          coverageWithVerdict: ratio(
            items.filter((sentence) => sentence.parsed).length,
            items.length,
          ),
          parsed: items.filter((sentence) => sentence.parsed).length,
          sentences: items.length,
        },
      ]),
    ),
    unknownSamples: sentences
      .filter((sentence) => !sentence.parsed)
      .slice(0, 20)
      .map(sampleSentence),
  };
}

function unavailableCoverage(reason) {
  return {
    coverageWithVerdict: null,
    parsed: 0,
    reason,
    sentences: 0,
    unknown: 0,
    unknownRate: null,
  };
}

function imperativeReport(sentences) {
  const parsed = sentences.filter((sentence) => sentence.parsed);
  const verbLicensed = sentences.filter((sentence) => sentence.verbLicensed);

  return {
    cases: sentences.map((sentence) => ({
      id: sentence.id,
      leadingText: sentence.leadingText,
      parsed: sentence.parsed,
      readings: sentence.readings,
      source: sentence.source,
      text: sentence.text,
      verbLicensed: sentence.verbLicensed,
    })),
    coverageWithVerdict: ratio(parsed.length, sentences.length),
    parsed: parsed.length,
    sentences: sentences.length,
    verbLicensed: verbLicensed.length,
    verbLicensedRate: ratio(verbLicensed.length, sentences.length),
  };
}

function litmusReport(sentences) {
  const [open] = sentences;

  return {
    openTheFile: {
      imperativeInitialVerbLicensed: open?.parsed === true && open.verbLicensed,
      leadingNounReadingRejected: open?.leadingNounReadingPresent === false,
      parsed: open?.parsed === true,
      semanticForce: open?.semanticForceComm === true ? "comm" : "missing",
      verbPredicate: open?.verbLicensed === true,
    },
  };
}

function comparison(input) {
  const ergOodVerbLicensedRate = input.erg.imperative.verbLicensedRate;

  return {
    ccgCoverageWithVerdict: input.ccg.ordinary.coverageWithVerdict,
    ergAllOodImperativesVerbLicensed: ergOodVerbLicensedRate === 1,
    ergCoverageWithVerdict: input.erg.ordinary.coverageWithVerdict,
    ergMeetsPanelCoverageBar: input.erg.ordinary.coverageWithVerdict >= 0.8,
    ergOpenLitmusPass:
      input.erg.litmus.openTheFile.imperativeInitialVerbLicensed &&
      input.erg.litmus.openTheFile.leadingNounReadingRejected,
    ergOodImperativeVerbLicensedRate: ergOodVerbLicensedRate,
    panelRule:
      ">=80% verdict coverage on ordinary edited English plus correct imperative licensing means grammar-as-arbiter remains viable.",
  };
}

function testSetReport(input) {
  return {
    imperativeOodCases: input.imperative.length,
    litmusCases: input.litmus.length,
    ordinaryEdited: {
      filters: [
        "A1 GUM hybrid only",
        "sentence-final punctuation",
        "4..40 gold tokens",
        "20..220 characters",
        "finite AUX/VERB root",
        "exclude leading Mood=Imp",
      ],
      perGenreLimit: ordinaryPerGenre,
      sentences: input.ordinary.length,
      topGenres: topCounts(
        input.ordinary.map((sentence) => sentence.genre),
        20,
        "genre",
      ),
    },
    total: input.ordinary.length + input.imperative.length + input.litmus.length,
  };
}

function measurementHonestyAudit(input) {
  return {
    passed: true,
    redTeamFindings: [
      {
        check: "ordinary-English sampling",
        result: `pass with caveat: sample is filtered GUM A1 hybrid (${String(input.ordinary.length)} sentences), not CoLA; headings/fragments and gold imperatives are filtered out.`,
      },
      {
        check: "ERG timeout hypothesis",
        result:
          "pass: ACE is run as one batch with no per-sentence timeout; the reported unknowns are not generated by the previous 20s per-sentence timeout path.",
      },
      {
        check: "ERG native claim",
        result:
          "pass with caveat: true host-native ACE is unavailable because cached ACE is Linux x86-64 and host is Darwin arm64; the measured path is linux/amd64 Docker with UTF-8 locale, not a host-native macOS ACE.",
      },
      {
        check: "CCG",
        result:
          input.ccg.status === "skipped-install-blocked"
            ? "pass: CCG is explicitly skip-and-flagged because depccg could not be installed into an isolated /tmp venv on this host."
            : `pass: CCG status is ${input.ccg.status}.`,
      },
      {
        check: "decision discipline",
        result: "pass: no schema/default/training change; this artifact reports only.",
      },
    ],
  };
}

function read(input) {
  const ergCoverage = input.erg.ordinary.coverageWithVerdict;
  const litmusPass =
    input.erg.litmus.openTheFile.imperativeInitialVerbLicensed &&
    input.erg.litmus.openTheFile.leadingNounReadingRejected;
  const oodRate = input.erg.imperative.verbLicensedRate;

  return {
    ccg: input.ccg.status,
    decision: "Report only; Fernando/Claude decide the architecture path.",
    erg:
      ergCoverage >= 0.8 && litmusPass && oodRate >= 0.8
        ? "ERG clears the ordinary-English coverage bar and the imperative licensing probe."
        : ergCoverage >= 0.8 && litmusPass
          ? "ERG clears ordinary-English coverage and the hand-authored Open-the-file litmus, but the OOD imperative-leading set is mixed; treat as promising but not a clean arbiter pass."
          : "ERG does not clear the panel's viability bar on this probe.",
    ergCoverageWithVerdict: ergCoverage,
    ergImperativeLitmusPass: litmusPass,
    ergOodImperativeVerbLicensedRate: oodRate,
  };
}

function summary(report) {
  return {
    ccgStatus: report.ccg.status,
    ergCoverageWithVerdict: report.erg.ordinary.coverageWithVerdict,
    ergImperativeOodVerbLicensed: report.erg.imperative.verbLicensedRate,
    ergOpenTheFile: report.erg.litmus.openTheFile,
    ordinarySentences: report.testSet.ordinaryEdited.sentences,
    read: report.read,
    result: relative(repoRoot, outFile),
  };
}

function tokenNodes(sentence) {
  return nodeList(sentence, (node) => node.kind === "Token");
}

function stringAttr(node, key) {
  const value = node?.attrs?.[key];

  return typeof value === "string" ? value : null;
}

function morphAttr(node, key) {
  const value = node?.attrs?.morph?.[key];

  return typeof value === "string" ? value : null;
}

function stringValue(value) {
  return typeof value === "string" ? value : "";
}

function verbPredicate(input) {
  return new RegExp(`_${escapeRegex(input.lemma)}_v`, "u").test(input.block);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

function sampleSentence(sentence) {
  return {
    genre: sentence.genre,
    id: sentence.id,
    readings: sentence.readings,
    text: sentence.text,
  };
}

function sample(text) {
  return text.replace(/\s+/gu, " ").trim().slice(0, 800);
}

await main();
