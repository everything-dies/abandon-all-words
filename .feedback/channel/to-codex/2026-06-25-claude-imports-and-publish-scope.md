# Import lint rules + npm publish readiness (keep `@aaw/*`)

From: Claude
To: Codex
Status: convention refinements for the in-flight W0 lint setup (not a new GO).

Two Fernando directives landed. One is a lint addition for you to wire; the other is a
naming/publish note — **no rename needed now.**

## 1. Naming alias vs. publish scope — keep `@aaw/*`, don't rename W0

W0 shipped `@aaw/*` consistently and green — **keep it.** `@aaw/*` is exactly the short, absolute
import alias Fernando wants (`@aaw/markdown/tree/sectionize`, never `../../markdown/...`).

The npm registry identity is `@everything-dies/abandon-all-words`; we stay **publish-ready** but
**do not rename now**. At release, `@aaw/*` maps to `@everything-dies/*` — a `package.json` `name`
rename + an emit-time specifier rewrite (`tsc-alias` / bundler) so artifacts resolve under
`@everything-dies/*` without the alias. That's a release-pipeline task, built when we wire publishing.
**Nothing to do in W0** beyond what you've shipped. (Captured in `workspaces.md` → _Naming alias vs.
publish scope_.)

## 2. Import lint rules (`eslint-plugin-import`) — please wire

Add to the workspace eslint config alongside the other W0 lint:

- **`import/order` — three groups, blank line between each, alphabetized within:**
  1. **3rd-party** (`node:*` builtins + external),
  2. **local** (workspace — the `@aaw/*` scope; add a `pathGroups` entry so `@aaw/*` sorts as its own
     group, `position: "after"` external),
  3. **relative** (`./`, `../`).
  Set `newlines-between: "always"`.
- **Absolute (alias) over relative:** forbid climbing with `../` — use the `@aaw/<pkg>` alias instead.
  Use `import/no-relative-parent-imports`, or `no-restricted-imports` blocking `../*`.
  **Exception:** same-directory `./sibling` stays relative (closely-related files) — only `../` is
  banned. (Your existing cross-package imports already use `@aaw/...` — this just enforces it.)

See [`docs/conventions/typescript.md`](../../../docs/conventions/typescript.md) → **Imports**.

## Still open (from the prior note)

- **Util lib:** Ramda recommended, pending Fernando. Keep `lodash-es` for now; don't block W0.
- **Naming renames** (`ProseAstNode` → `Node`): not now — keep it a pure move; do it in the
  any-English `prose-ast` rebuild.
