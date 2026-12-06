# Abandon All Words

> Restore the draft.
>
> Restore the **latest** draft.

Latest edited, saved, or archived? The author should be able to see which meaning the test used.

Abandon All Words is an experimental toolchain for turning ordinary Markdown into software behavior
tests. The goal is for the people who describe a journey to recognize their words in the test
result. Developers supply the application-specific actions and assertions. When a sentence leaves an
important choice unresolved, the proposed runner should point to the source and stop before acting.

## What works today

The structural parser preserves statements and their Markdown source spans. The linguistic pipeline
adds syntax and diagnostics with external workers. The library can also discover glossary folders,
load handler modules, and combine handlers from parent and child folders.

Matching prose to application actions and executing a journey are still in design. The browser probe
is a separate tool for observing a running app.

## Try the sentence pair

From the repository root, with Node.js 24 and pnpm 10.12.1:

```sh
pnpm install --frozen-lockfile
pnpm build
out=$(mktemp -d)
node packages/cli/dist/src/index.js parse examples/recover-a-draft.md --out "$out"
cat "$out/recover-a-draft.prose-ast.json"
```

The output contains two `Sentence` nodes with distinct source spans. This path uses no browser,
Python, or language models. See the [walkthrough and recorded evidence](docs/evidence.md) for what
the result establishes.

## Help shape the next experiment

The next product milestone is one source-linked action on a synthetic app, paired with a case that
stops on an unresolved choice. [Work with us](docs/participate.md) if you write specs, build test
tools, study language, or can sponsor an evaluation. Follow progress in
[open issues](https://github.com/everything-dies/abandon-all-words/issues?q=is%3Aissue%20is%3Aopen).

Maintained by [Fernando Camargo](https://github.com/fernandocamargo). The project code uses the
[Apache License 2.0](LICENSE).
