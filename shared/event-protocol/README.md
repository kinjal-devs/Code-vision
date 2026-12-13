# CodeVision Execution Event Protocol

Protocol version: **1.0.0**. The transport-neutral envelope is shared by every language adapter and can be streamed over WebSocket, stored in a session log, or replayed from snapshots.

Required fields: `protocolVersion`, `sessionId`, `sequence`, `timestamp`, `language`, `kind`, `source`, `payload`, and `dataQuality`.

Initial event kinds: `program.started`, `program.finished`, `line.started`, `variable.created`, `variable.updated`, `function.entered`, `function.exited`, `loop.iteration`, `condition.evaluated`, `stack.changed`, `heap.changed`, `output.written`, `exception.raised`, and `debug.paused`.

Data quality is explicit: `observed` means directly exposed by a runtime, `inferred` means derived, and `unavailable` means the adapter cannot expose it. Never fabricate physical memory addresses.
