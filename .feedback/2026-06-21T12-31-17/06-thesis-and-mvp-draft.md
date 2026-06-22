# 06 — Thesis, Promise & MVP (DRAFT for review)

**Status:** DRAFT. Lives in `.feedback/`, **not** in `CONTEXT.md`. Built from your answers on
2026-06-21. **Bold decisions** are yours (quoted/tightened). **Open decisions** (§8) are tensions
your own answers exposed that I cannot close for you. Merge into `CONTEXT.md` §"Product thesis" /
§"Target users" / §"MVP scope" / §"Non-goals" once you and GPT agree — coordinate first, since GPT
is editing `src/`.

---

## 1. Thesis

**Your words (the decision):**

> AAW lets non-techie people write tests in natural human language (an evolution from Gherkin) that
> become Playwright tests, so the legitimate owners of the business logic and requirements — prior to
> developer bias — get automated testing of user journeys and flows, giving developers confidence to
> build without messing around with unknown behavior or scenarios. The idea is to not overload
> developers with even more work.

**Tightened one-liner (for the doc header):**

> *AAW lets the people who own the requirements — PO, PM, designer, support, even users — write
> user-journey tests in plain language that become Playwright tests, so behavior is verified by the
> people who define it instead of being re-encoded through developer bias, without adding to the
> developer's workload.*

**The reframe you should own (mine, contested):** this is **not "an evolution of Gherkin."**
Gherkin is executable because it is a *constrained* grammar bound to a developer-written *step
library*. You are deleting **both** — free prose, no step library — and betting an LLM reconstructs
the binding. So AAW keeps Gherkin's **collaboration value** (stakeholders express behavior) and
*replaces* its **execution mechanism** (step definitions → LLM normalization + consumer handlers).
The word "evolution" hides the exact spot where ~100% of the technical risk lives. Call it what it
is. (See O1.)

---

## 2. The promise, and the one failure mode that voids it

Promise: a non-technical author writes a flow; AAW verifies the app does it; the developer can
refactor with confidence without re-reading every scenario.

The promise is **not** voided by tests failing — you *want* specs that can fail (describing
not-yet-built behavior is a feature; §3). It is voided by exactly one thing:

> **The false pass / wrong-reason fail:** the outcome is driven by AAW mis-reading the prose, not by
> the app's real behavior.

A false pass hands the developer **false confidence**, which is strictly worse than no test. So the
product's real quality metric is **not** "did the LLM understand the sentence" — it is:

> **Does every pass and every fail happen for the reason the human author meant?**

Design implication for the whole MVP: make wrong-reason outcomes **loud and detectable**, never
rare-and-silent. An honest "I can't faithfully test this sentence" diagnostic is a *success*; a
confident-but-wrong intent is the only real failure.

---

## 3. Who writes specs

**Anyone who can mentally walk a flow and put it into words** — PO, PM, designer, support, a
developer triaging a bug, or a permitted end user. No Playwright / MSW / TypeScript knowledge
required. **Specs may describe behavior that does not yet exist** (a failing test as a TDD seed:
start the ticket from the spec). [your answer — locked]

Design consequence: authors *will* routinely write under-specified or impossible specs. Handling
"not enough to test this" and "this references nothing real" as **first-class, friendly diagnostics**
is core MVP scope, not an edge case.

---

## 4. The economic bet — the real make-or-break (it is not the LLM)

"Don't overload developers" is your core promise. Non-goal #1 means developers still do *some* work
— *AAW won't guess how the app works; it needs human knowledge* (product-term → endpoints /
selectors / fixtures / MSW bindings, intent handlers, resource mappings). The clarification you added
(2026-06-21): that work is **occasional and amortized**, not per-test. A developer declares — rarely,
and close to the code — *which endpoints/resources a glossary term leans on*; in exchange the whole
org can author and own e2e tests instead of routing every scenario through a developer who must hold
all the domain knowledge **and** translate it **and** maintain the tests. That is an organizational
unlock, not a cost shuffle — *provided one assumption holds.*

The load-bearing assumption is exactly that **infrequency**: a high **reuse ratio**, one binding
serving many specs. It's the right design; it's still an assumption to *measure*, not assume:

> Does one developer-authored binding (e.g. `Delivery Fee` → its control) get reused across *enough*
> stakeholder-authored specs that total developer effort drops **below** "just write the Playwright
> tests yourself"?

If a developer must hand-bind almost every new term in almost every new spec, AAW has **added** work
and inserted an LLM as a liability. **The MVP should state a target reuse ratio** (even rough: "a
~20-term DPS pricing binding should cover ~80% of new pricing specs with zero new developer work").
*This* number — not model accuracy — decides whether the thesis is true. (See O2.)

Related: "prior to developer bias" is real at the **spec** layer but does **not** propagate to
execution by itself. The binding layer is developer-authored, so a wrong binding ("Delivery Fee" →
wrong control) makes an unbiased intent assert against the wrong thing. Unbiased intent + biased
binding = biased result. The bindings need their own validation/review path.

### 4.1 What the evidence says (you asked me to research it — I did)

The claim that **stakeholder involvement in acceptance/automated testing reduces defects** holds, but
on **moderate** evidence — case studies, experience reports, practitioner surveys, not controlled
trials. Cite it with that caveat:

- VersionOne practitioner survey: **63%** of ATDD-adopting teams reported fewer defects, **57%**
  reported better quality.
- Regulated-industry case study: ATDD linked to a **5–30% drop in fault-slip-through** and ~**55%**
  reduction in avoidable post-release fault cost.
- Requirements are where bugs originate (~**56%** of defects trace to the requirements phase) — which
  is exactly the gap AAW attacks by moving verification to the people who own requirements.

But the same literature names the **cost**, and for AAW the cost *is* the risk: Haugset & Stålhane
(automated acceptance testing as an RE practice) find these methods demand *disciplined developers
and dedicated customers*, and that **customers preferring traditional elicitation is itself the
adoption bottleneck**. For AAW: the hard part is not the pipeline — it's whether non-developers will
actually *write the specs*. That's an adoption risk no amount of good engineering fixes.

**The sharpest signal — and it bears directly on your "load-bearing execution" choice.** The closest
prior art to AAW is a 2025 industrial study (*Acceptance Test Generation with LLMs*, arXiv 2504.07244)
that built two LLM tools and measured them with real product owners:

- **As an authoring aid** (LLM drafts Gherkin scenarios for POs to refine): **95%** rated helpful
  across 65 uses; 8/10 quality; POs valued it most for surfacing *missing* acceptance criteria.
- **As an execution generator** (LLM emits runnable test scripts): only **~60% correct on first
  pass**; 92% usable *after* fixes/regeneration; **8% discarded**. Dominant failure mode:
  **"lack of context"** in the input. The authors **mandate developer review**: *"LLM outputs cannot
  be blindly trusted; developers must review."*

Two consequences for AAW:

1. **Context is the lever — exactly your argument.** The #1 failure was missing context, which is
   precisely what the glossary + bindings supply. This *supports* glossary-first design and the
   reuse-ratio bet: richer shared context → better normalization.
2. **The evidence leans toward the lock gate you declined.** The study closest to your idea found the
   LLM trustworthy for *authoring* but **not** trusted at *execution* without a human review gate.
   You chose "load-bearing for execution"; the field's best current data says execution-grade trust
   needs a human-accept step — at least until *your own* corpus shows the false-pass rate (§2) is low
   enough to remove it. This is the strongest external reason to revisit "both, gated by locks."

Sources: VersionOne/industry ATDD figures and SbE defect data via the searches below; Haugset &
Stålhane, *Automated Acceptance Testing: A Literature Review and an Industrial Case Study*; arXiv
2504.07244, *Acceptance Test Generation with Large Language Models: An Industrial Case Study*.

---

## 5. The technical bet & what "feasible" means

You chose **LLM load-bearing for execution** (accepted intents run automatically). You also said a
precision bar is "not really relevant — either it's feasible or we drop it." Fair — but "feasible"
still needs a *test*, and the useful one is not a precision %; it is §2's right-reason metric applied
to §6's hardest spec:

> **Go/no-go test:** on the hardest target spec, (a) every accepted intent's pass/fail traces to a
> reason the author would recognize, and (b) every sentence AAW cannot faithfully normalize surfaces
> as a diagnostic rather than a confident-but-wrong intent. If AAW ever silently asserts the wrong
> thing, the bet has failed — regardless of percentages.

That is a binary you can act on, and it honors "feasible or drop it" without inventing a metric you
don't want. (See O5.)

---

## 6. The smallest *credible* slice (reconciling "start complex" with "you have no app to run yet")

You said: start from the most complex — agreed in spirit (a trivial PoC that can't extend is
worthless). But two of your answers collide: **load-bearing execution** needs an app to execute
against, and `CAPABILITY_NOTES.md` says the DPS UI and bindings deliberately do **not** exist yet.
You cannot *execute* the hardest spec against nothing.

**Resolution — split the two hard things; attack the genuinely hardest one first, stub the other:**

- **Normalization-hard, execution-stubbed (first):** take **Partial Experiment fallback** — your
  richest prose (precedence, empty-vs-zero slots, relationship assertions). Push it all the way to an
  **Intent Artifact** and assert *that* (golden artifact + honest diagnostics). No UI required. This
  directly tests the load-bearing bet: can the hardest prose normalize correctly and admit what it
  can't?
- **Execution-real, normalization-easy (second):** take **flat Delivery Fee** — a true UI journey
  (open → choose → fill → save → assert) — and run it against a **minimal fixture app** to prove the
  Playwright dispatch + binding-reuse story end to end.

**Critical insight:** these two specs stress **different halves of your bet.** Partial Experiment is
a *domain-resolution* problem that barely touches Playwright — it validates the **engine**. Flat
Delivery Fee is the *user-journey* problem your thesis actually sells — it validates the **promise**.
"Most complex for normalization" ≠ "most representative of the product." Do **only** Partial
Experiment and you'll have a clever normalizer with an unproven product; do **only** Delivery Fee and
you'll have a cute demo that collapses on real complexity. The MVP needs **both**, in that order.
(See O3.)

---

## 7. Non-goals (v1)

1. **AAW will not guess how your app works.** It depends on human-supplied knowledge (glossary +
   bindings). It is a **contract** — a manual that happens to be executable — not an inference engine
   over your UI. [yours]
2. **AAW is not a test runner.** It is glue over trusted tools (Playwright now, MSW later). It
   normalizes and dispatches; it does not re-implement execution. [yours]
3. **AAW is not Gherkin and not mere documentation.** Beyond docs (executable); beyond Gherkin (no
   step library). [yours, restated]
4. *(Proposed)* **AAW will not promise correct tests from vague specs.** Under-specified or
   impossible specs produce diagnostics, not best-effort guesses — because a wrong-reason pass is
   worse than no test (§2). [needs your yes/no]

---

## 8. Open decisions (your answers created these; close them deliberately)

| # | Decision | Why it's open | My lean |
|---|----------|---------------|---------|
| O1 | Own "revolution, not evolution"? | "Evolution of Gherkin" hides that you deleted the step library — the seat of all risk. | Own it: sell the collaboration value, be honest about the new execution mechanism. |
| O2 | Target **binding reuse ratio** (§4) | "Don't overload devs" is true only above some ratio; undefined today. | Commit to a rough target now — it's the true success metric. |
| O3 | First demo: **engine** vs **promise** (§6) | The two candidate specs test different halves of the bet. | Both, Partial Experiment then Delivery Fee. |
| O4 | **Execution substrate** | Load-bearing execution needs something to run; DPS UI bindings don't exist. | Tiny fixture app for Delivery Fee; stub execution for Partial Experiment. |
| O5 | The "feasible or drop it" test (§5) | You rejected a precision %; the right-reason metric replaces it. | Adopt the right-reason metric as go/no-go. |
| O6 | Non-goal #4 (vague specs → diagnostics) | Follows from §2 but you haven't said it. | Adopt it. |
