# Stop Dispatch on Handler or Wait Failure

V1 dispatch stops by default when an **Intent Handler** or **Wait Evaluator** fails. The resulting **Dispatch Failure** should carry source-backed diagnostic context, but the **Intent Artifact** will not include an `onFailure` policy field in v1.

## Consequences

Later failures are less likely to obscure the first failing setup, wait, or interaction. Any recovery, continuation, or skip behavior must be designed explicitly later rather than being implied by the normalized artifact.
