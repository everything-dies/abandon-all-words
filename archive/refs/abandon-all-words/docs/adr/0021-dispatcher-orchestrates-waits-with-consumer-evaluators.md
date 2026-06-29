# Dispatcher Orchestrates Waits With Consumer Evaluators

The runtime **Intent Dispatcher** will evaluate `waitFor` before delivering an **Intent Dispatch** to the target **Intent Handler**. Consumers provide **Wait Evaluators** for specific wait condition kinds, so the dispatcher orchestrates sequencing while environment-specific wait behavior remains consumer-owned.

## Consequences

Intent handlers do not need to manually inspect and satisfy every wait condition. Wait behavior can use Playwright, network tools, or domain resources at runtime without placing selectors, endpoint bindings, or runtime handles into the serialized **Intent Artifact**.
