# Start V1 With Setup, UI, and Network Serve Intents

The v1 **Core Intent Vocabulary** will include `setup.group`, `setup.state`, `ui.navigate`, `ui.click`, `ui.fill`, `ui.clear`, `ui.select`, `ui.upload`, `ui.drag`, `ui.drop`, `ui.drag-and-drop`, `ui.assert.visible`, `ui.assert.text`, `ui.assert.state`, `network.serve`, `system.ambiguous`, and `system.unsupported`. The UI interaction family includes file upload and drag/drop because those are common UI semantics; network behavior uses `network.serve` rather than mock-oriented terminology.

## Consequences

V1 can normalize common UI-facing specs such as opening pages, filling fields, clicking controls, selecting options, uploading files, dragging and dropping, asserting visibility/text/state, declaring initial setup state, and serving described network responses. Storage, cookies, and broad domain configuration remain excluded until concrete corpus pressure justifies schema expansion.
