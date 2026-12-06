# Abandon All Words

Abandon All Words explores how to use ordinary Markdown as the source for software behavior tests.
The parser turns a spec into structured JSON and traces each statement back to its original wording.
Binding those statements to application actions and assertions is still in design.

## Try the parser

From the repository root, use Node.js 24 and pnpm 10.12.1. This walkthrough uses the structural
Markdown parser and runs without a browser, Python, or language models.

```sh
pnpm install --frozen-lockfile
pnpm build
```

Try a one-line instruction under a heading, using a fresh temporary directory for input and output:

```sh
demo=$(mktemp -d)
printf '# New notebook\n\nOpen [Notes](./notes.md).\n' > "$demo/journey.md"
node packages/cli/dist/src/index.js parse "$demo/journey.md" --out "$demo/output"
cat "$demo/output/journey.prose-ast.json"
```

The statement reads `Open Notes.` in the JSON, but it still carries the link to `./notes.md`, the
heading `New notebook`, and the character offsets of the original Markdown. `parse` also accepts a
directory and writes one `prose-ast/v1` document per Markdown file.

## Other entry points

- **Browser probe.** `abandon-all-words probe` opens a URL in Playwright Chromium, records network
  activity, and reports what rendered. It takes a URL, not a spec. After building, run
  `node packages/abandon-all-words/dist/src/cli.js probe --help` for options. To run it against your
  own app, install the browser with
  `pnpm --filter @everything-dies/abandon-all-words exec playwright install chromium`, then use
  `--url http://127.0.0.1:5173` in place of `--help` if your app listens there. Logs and screenshots
  can contain application data.
- **Library.** The experimental [TypeScript interfaces](packages/abandon-all-words/src/index.ts)
  discover specs and glossary folders, parse individual specs, and load and combine glossary
  handlers in inheritance order.
- **Language research.** The [parser CLI](packages/cli/src/index.ts) also exposes `linguistics` for
  raw tool output and evaluators for syntax (`evaluate-a1`), references between mentions
  (`evaluate-a1-coref`), and grammaticality (`evaluate-a2`). These are separate experiments with
  external workers, models, or grammars; they are not stages of the quick start.

## Project state

The [design notes](docs/design/redesign.md) describe the proposed path from parsed specs to test
execution. There were no open issues at the December 6, 2026 refresh. The
[open issues list](https://github.com/everything-dies/abandon-all-words/issues?q=is%3Aissue%20is%3Aopen)
shows the current queue.

To check the compiled tests after `pnpm build`, pass the files directly to Node. On Node.js 24, the
workspace's `pnpm test` script stops at the Markdown package because it passes a directory instead
of test files.

```sh
node --test 'packages/*/dist/test/**/*.test.js'
```

## License

The project code is licensed under the [Apache License 2.0](LICENSE).
