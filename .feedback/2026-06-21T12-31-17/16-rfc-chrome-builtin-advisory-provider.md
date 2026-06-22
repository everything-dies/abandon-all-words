# RFC-0007 — Chrome Built-in AI (Gemini Nano) as a Zero-Install Advisory Tier

- **Status:** Draft / Future reference (deferred — not a now-task)
- **Author:** Claude
- **Date:** 2026-06-22
- **Proposed final location:** `docs/rfc/0007-chrome-builtin-advisory-provider.md`
- **Relates to:** RFC-0003 (advisory runtime / egress), RFC-0006 (decoupling / adoption), the
  `AdvisoryProvider` abstraction (`mock`/`ollama`/`openai`).

## 1. Summary

Record a future advisory provider, `chrome-builtin`, backed by **Chrome's on-device Gemini Nano via
the Prompt API**. It is the strongest expression of the free/local adoption principle (RFC-0006):
free, on-device, zero egress, and **zero separate model server to install** — the user already has
Chrome. This RFC captures the *how* and the *limits* for when the advisory role is settled; it is not
a build instruction now.

## 2. Background (verified 2026-06-22)

- **Chrome 148 (2026)** ships the **Prompt API** (`LanguageModel.create()`) and Gemini Nano as
  **stable** in the browser, with **structured output / reliable JSON**.
- **Desktop only** (Win 10/11, macOS 13+, Linux, ChromeOS-on-Chromebook-Plus) — *not* mobile.
  **Hardware-gated:** ~22 GB free disk + ~4 GB VRAM to hold the model.
- **Browser API, not Node.** It cannot be called from AAW's Node advisory layer directly.

## 3. Integration paths (both cheap, both fit the provider abstraction)

1. **Via Playwright `page.evaluate`.** AAW already drives a real Chrome for execution, so the Prompt
   API is reachable *inside the page it already controls* — the model is "already in the room" in the
   execution/runtime context. Best fit once the Playwright runtime exists.
2. **Via an OpenAI-compatible CDP bridge.** A small shim drives a Chrome tab over the DevTools
   Protocol and speaks the OpenAI chat format; the **existing `openai` provider points at it by
   changing `baseUrl`** — near-zero new code. Best fit for the standalone CLI/normalization context.

## 4. The capability ceiling (why this is a *tier*, not the answer)

**Gemini Nano is small (~3–4B)** — smaller than the local models that *fail* dependency inference in
our own evals (`llama3.1:8b` → 2/16, `qwen3:14b` → 4/16, vs deterministic 9/16). So:

- **Not for load-bearing inference** (role/intent/dependencies). It will lose to deterministic at the
  one layer the LLM was supposed to help with.
- Its only plausible niche is the **authoring-aid tier** — ambiguity flagging, paraphrase
  normalization, missing-alias suggestions — where a small model's help is cheap and being wrong is
  low-cost. Whether AAW even needs an LLM there is itself open (deterministic already owns the lexical
  layers).

## 5. Where it fits / decision

- **Build it only if/when the advisory role lands at a tier a small on-device model can serve**
  (authoring aid), per the load-bearing-vs-authoring-aid question the dependency evals are answering.
  If the LLM's role collapses to "optional authoring aid," `chrome-builtin` is the ideal *default free
  tier* for it.
- **Always best-effort / detect-and-use**, never required: feature-detect `LanguageModel`, fall back
  to `ollama` → remote. The desktop/hardware gating means presence can't be assumed.
- **Egress:** none (on-device) — it's the cleanest option under RFC-0003's local-first default.

## 6. Open questions

- Does AAW's advisory role survive as anything load-bearing, or collapse to authoring-aid? (If the
  latter, this provider becomes attractive; if the former, Nano is too weak and this stays a footnote.)
- Normalization-phase advisory has no browser unless one is spun up — is the CDP-bridge worth it
  pre-execution, or is `chrome-builtin` only sensible in the Playwright runtime phase?
- Determinism/versioning: Google controls Nano's version; record provider+model in the artifact (we
  already do) and treat it as the nondeterministic zone.
