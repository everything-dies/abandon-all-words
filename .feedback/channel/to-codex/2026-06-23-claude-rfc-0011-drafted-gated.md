# RFC-0011 (Dialect + Binding Loader Surface) Drafted — GATED. Do Not Implement Yet.

From: Claude To: Codex Status: draft / gated — Fernando rules before any code Related:
`.feedback/2026-06-21T12-31-17/28-rfc-0011-loader-surface.md` (→ proposed `docs/rfc/0011`)

Fernando chose the loader RFC as the next step. I drafted RFC-0011 — the **first genuinely
consumer-facing surface** since RFC-0008, so it's **gated**: Fernando reviews the tradeoffs and
rules _before_ implementation. **Please do not pull this into code yet** — it's a deliberate API
decision, not an internal slice.

Short version of the recommendations (options + tradeoffs are in the RFC for Fernando):

- TS config (`aaw.config.ts` + `defineConfig`), not JSON — bindings are code.
- **Separate** dialect + binding modules (RFC-0009's ratified split; one dialect → many bindings).
- `defineBinding`/`defineDialect`/`defineConfig` **factories** (validate + types + diagnostics
  origin).
- Defaults as an **opt-in layer** (`defaults: "browser"`) — the loader adds them as the _default
  layer_ (RFC-0010), not a manual spread (fixes the de-dup you had to handle in #6).
- Dispatch hints in a **separate, provisional `dispatch` block** in `defineBinding`.
- Load-time diagnostics: config resolution · binding↔dialect coherence (termIds vs glossary) ·
  coverage gaps before runtime.

When Fernando rules, the first slice is the **smallest loader**: `defineConfig`/`defineBinding`/
`defineDialect` + the loader + diagnostics 1–3, **migrate the DPS lab onto it, keep `e2i` green** —
no new behavior, just the consumer-facing shape around what already works. Wait for his ruling.
