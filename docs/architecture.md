# CodeVision Architecture

## Product direction
CodeVision is a web IDE and visual execution environment. Initial targets: Python, C, C++, Java, R, HTML, CSS and JavaScript. CVL is a future custom language.

## System boundaries
- Frontend: editor, project UX, debugger controls, visualization and event playback.
- Backend API: identity, project metadata, execution-session orchestration and event transport.
- Language adapters: language-specific instrumentation mapped to the shared event protocol.
- Execution runners: isolated, disposable environments for untrusted cloud workloads.
- Shared contracts: versioned schemas and language capability registry.
- Infrastructure: PostgreSQL, Redis, observability and deployment configuration.

## Execution modes
Browser execution is appropriate for runtimes that can safely run in browser workers (for example WebAssembly runtimes). Cloud execution is required for native toolchains or deeper runtime debugging. Both modes emit the same normalized event envelope while exposing capability differences.

## Security boundary
Never execute submitted source inside the FastAPI process. Cloud runners must be isolated, disposable, non-privileged and resource-limited, with network denied by default. Never mount secrets into untrusted runners. Browser execution must use workers or sandboxed frames and restrictive CSP; it is not a security boundary for server resources.

## Persistence
PostgreSQL is the source of truth for users, projects, files, sessions and durable metadata. Redis is for ephemeral coordination and transient session state. Event histories need bounded retention and snapshots.

## Phase 1 scope
Repository structure, development scaffolding, shared event contract, health endpoint, local services, baseline tests and documentation. Arbitrary code execution is deliberately not enabled.
