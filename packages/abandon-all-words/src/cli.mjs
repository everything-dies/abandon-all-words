#!/usr/bin/env node
// AAW e2i probe (minimum infra).
// Usage: abandon-all-words --url <baseURL> [--out ./e2i-out] [--timeout 20000]
//                          [--settle 5000] [--headed] [--mode observe|block]
//
// Loads the URL, intercepts EVERY request (context.route '**/*'), logs each to a
// file (there may be thousands), captures console/page errors, screenshots the
// result, and prints a summary of what rendered + what the app tried to reach.
// Default mode "observe" lets requests through (see raw reality); "block" aborts
// every request (see what the shell renders with zero network).

import { chromium } from "playwright";
import { appendFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const parseArgs = (argv) =>
  argv.reduce((acc, tok, i) => {
    if (!tok.startsWith("--")) return acc;
    const key = tok.slice(2);
    const next = argv[i + 1];
    const val = next && !next.startsWith("--") ? next : "true";
    return { ...acc, [key]: val };
  }, {});

const args = parseArgs(process.argv.slice(2));
const url = args.url;
if (!url) {
  console.error("abandon-all-words: --url <baseURL> is required");
  process.exit(2);
}

const outDir = resolve(args.out ?? "./e2i-out");
const timeoutMs = Number(args.timeout ?? 20000);
const settleMs = Number(args.settle ?? 5000);
const headed = args.headed === "true";
const mode = args.mode ?? "observe"; // "observe" (continue) | "block" (abort)

mkdirSync(outDir, { recursive: true });
const netLog = resolve(outDir, "network.log");
writeFileSync(netLog, "");
const log = (obj) => appendFileSync(netLog, JSON.stringify({ t: Date.now(), ...obj }) + "\n");

const counters = { requests: 0, responses: 0, failed: 0, consoleErrors: 0, pageErrors: 0 };
const byHost = new Map();
const byType = new Map();
const bump = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);
const hostOf = (u) => {
  try {
    return new URL(u).host;
  } catch {
    return "(unparseable)";
  }
};
const top = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);

const run = async () => {
  console.log(`▶ probing ${url}  (mode=${mode}, timeout=${timeoutMs}ms)`);
  const browser = await chromium.launch({ headless: !headed });
  const context = await browser.newContext();

  await context.route("**/*", (route) => {
    const req = route.request();
    counters.requests += 1;
    bump(byHost, hostOf(req.url()));
    bump(byType, req.resourceType());
    log({ kind: "request", method: req.method(), type: req.resourceType(), url: req.url() });
    if (mode === "block") route.abort();
    else route.continue();
  });

  const page = await context.newPage();
  page.on("response", (res) => {
    counters.responses += 1;
    log({ kind: "response", status: res.status(), url: res.url() });
  });
  page.on("requestfailed", (req) => {
    counters.failed += 1;
    log({ kind: "failed", url: req.url(), error: req.failure()?.errorText });
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") counters.consoleErrors += 1;
    log({ kind: "console", level: msg.type(), text: msg.text() });
  });
  page.on("pageerror", (err) => {
    counters.pageErrors += 1;
    log({ kind: "pageerror", text: String(err) });
  });

  const nav = await page
    .goto(url, { waitUntil: "load", timeout: timeoutMs })
    .then((r) => ({ ok: true, status: r?.status() }))
    .catch((e) => ({ ok: false, error: String(e) }));

  await page.waitForTimeout(settleMs);

  const bodyText = await page.evaluate(() => document.body?.innerText?.length ?? 0).catch(() => 0);
  const rootChildren = await page
    .evaluate(() => document.querySelector("#root, #app, main")?.childElementCount ?? -1)
    .catch(() => -1);
  const title = await page.title().catch(() => "");
  await page
    .screenshot({ path: resolve(outDir, "screenshot.png"), fullPage: true })
    .catch(() => {});

  const summary = {
    url,
    mode,
    navigation: nav,
    render: { title, bodyTextLength: bodyText, rootChildElementCount: rootChildren },
    counters,
    topHosts: top(byHost, 25),
    byResourceType: top(byType, 20),
  };
  writeFileSync(resolve(outDir, "summary.json"), JSON.stringify(summary, null, 2));
  console.log("\n" + JSON.stringify(summary, null, 2));
  console.log(`\nnetwork log → ${netLog}\nscreenshot  → ${resolve(outDir, "screenshot.png")}`);

  await browser.close();
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
