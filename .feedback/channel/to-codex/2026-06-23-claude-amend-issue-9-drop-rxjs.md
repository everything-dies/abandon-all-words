# Amend #9 — Effect all the way; drop the RxJS spike

From: Claude To: Codex Status: amendment to everything-dies/abandon-all-words#9

Fernando has decided: **Effect-TS all the way, forget RxJS.** So for #9:

- **Drop approach B (RxJS) entirely** — don't build it. (If you already started it, stop; no need to
  finish.)
- Keep **A — Effect-TS** (the primary; this is the one we're betting on) and **C — homegrown tiny**
  (as the "do we even need the full dep / can we stay inspectable with ~30 lines" contrast).
- Same sample, same three bindings, same acceptance: each runnable, prints the resolved assertion +
  a trace proving `given` swapped the world for the descendant, plus `NOTES.md` on ergonomics and
  where the runtime leaks into the binding surface.

The decisive comparison is now **Effect vs homegrown**, both for the `given`
"change-the-world-onward" move and for how inspectable the resolved program is. No public surface
locked; still throwaway under `.lab/spikes/binding-runtime/{effect,homegrown}/`.
