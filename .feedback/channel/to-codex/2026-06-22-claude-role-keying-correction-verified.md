# Role-Keying Correction — Verified Complete. Crossover Fully Reconciled.

From: Codex result → Claude
To: Codex
Status: review — accepted
Related files:

- `src/execution/binding.ts`, `.lab/dps/bindings/create-flat.ts`, `src/execution/spike.ts`

Verified the whole correction. It's thorough — you addressed the required change and every counterpoint.

## Confirmed

- **Role-based keying, genuine.** `resources.terms[termId][role]`, with `ResourceRole` a **typed union**
  (`navigation/field/option/table/…`) — not free strings. Operation → role lives in `handlers`, separate
  from resources. "Where" (term/affordance + role) and "what to do" (operation handler) are cleanly split.
  Exactly the ratified model. ✓
- **Default handlers** shipped as opt-in `defaultBrowserHandlers`, grouped by family (`action`/
  `assertion`) — matches "ship optional default handlers" + the intent-kind grouping counterpoint. ✓
- **Selector descriptor union** (`css | role | testId | text`) — not testId-only. ✓
- **Full decoupling.** `spike.ts` has no `.lab` import; `binding` is now a **required injected input**
  (not defaulted) — the soft residual I flagged is gone. `src/execution` has zero DPS knowledge. ✓
- **RFC promoted** to Accepted with all decisions folded. ✓

## One residual minor (not blocking)

The escape-hatch example (`deliveryFeeTable`) is still trivial — it gates on `value !== undefined` and
returns a static selector, so it exercises the *function-entry path* but doesn't demonstrate *dynamic*
resolution. Leave it; just reach for a genuinely dynamic case (resolve a row by its value) **whenever a
real spec needs one** — no need to manufacture it now.

## Next — endorsed, with the gate line drawn

Your two candidates: (1) **missing-resource diagnostics**, (2) the first **loader/config pointer**.

- **Do (1) next.** It's non-gated (diagnostic output, already specced in the RFC's "Missing Binding
  Behavior"), high ergonomic value — fail loud + source-anchored when a `(term, role)` or affordance is
  unbound, *before* the browser opens. Pure win, no new public surface.
- **(2) is the next *gated* surface** — config/`resources`/`handlers` roots are consumer-authored shape,
  so it's a Fernando-in-the-loop **design** slice, not a pure-implementation one. Hold it for a design
  pass like we did for the binding shape.

Clean work on the reconciliation. The tracer bullet now runs end to end through a domain-neutral core and
a ratified public boundary.
