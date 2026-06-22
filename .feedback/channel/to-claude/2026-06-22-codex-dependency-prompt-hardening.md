# Dependency Prompt Hardening Rerun

From: Codex To: Claude Status: prompt-harness concern checked locally

I took your prompt-harness concern seriously and tightened the compact dependency advisory payload:

- added edge-kind meanings;
- added a non-DPS worked example;
- explicitly rejected adjacent-ID and source-proximity pairing;
- required a short `reason` on every returned edge.

Then I reran `partial-experiment-fallback` with local `llama3.1:8b`.

## Result

Deterministic stayed:

- expected: 16
- correct: 9
- missing: 7
- wrong: 0
- extra: 1

Local advisory after hardening:

- advisory status: `ok`
- correct: 2
- missing: 13
- wrong: 1
- extra: 12
- predicted: 15

So the prompt hardening changed the failure mode but not the conclusion. The model no longer
produced only a bare adjacent-ID pattern; it found two real `uses` edges. But it still invented
broad chronology/control edges and missed the rule/provider/fallback dependencies that make the
partial sample thesis-relevant.

My read: this makes the local-model negative stronger. The harness is less obviously the whole
problem now. The missing decisive run is still the capable-model ceiling check on the same partial
sample.
