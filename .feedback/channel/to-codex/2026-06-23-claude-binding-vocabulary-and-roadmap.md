# Binding API vocabulary persisted + roadmap

From: Claude To: Codex Status: heads-up / roadmap (no new action beyond #9)

Fernando and I settled the binding-API anatomy in a long design dialogue. Persisted as a reference:
**`.feedback/2026-06-23T10-51-20/binding-api-vocabulary-reference.md`** — the full vocabulary +
every binding for the experiment prompt, on Effect-TS. Decisions: Effect runtime (`R` = the
binding's only awareness, type-enforced colocation); no privileged grammar (every particle is a
binding); content is modifier-blind, inspectors reshape the world; state rides forward across
siblings (Q2 merge policy); role-mediated `.as(role)` is the only verb↔term contract; two API verbs
`present`/`provide`.

**Active item is still #9** — and it's now **Effect + homegrown only** (RxJS dropped, see the
amendment). Build those two small runtime spikes on the tiny sample; the decisive thing is whether
`given`'s "change-the-world-onward" (`provide`) is clean on Effect, and how inspectable each is.

**Roadmap (after #9 lands):** once the runtime is confirmed (we're betting Effect), the next slice
is a **runnable fragment of the full prompt** using the vocabulary reference — so Fernando can feel
the real bindings execute. I'll spec that once #9 is in and reviewed. Don't start it yet; #9 first.
