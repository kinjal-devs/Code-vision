# CodeVision

**See the logic. Understand the execution.**

CodeVision is a multi-language programming environment that turns program execution into an interactive visual experience.

## Development phases

- [x] **Phase 1 — Foundation:** monorepo structure, React + TypeScript + Vite, FastAPI, shared event protocol, local infrastructure and CI.
- [x] **Phase 2 — IDE workspace:** Monaco editor, file explorer, editable starter files, tabs, language-aware syntax highlighting, terminal/output/problems panels, and visualizer/preview workspaces.
- [ ] **Phase 3 — Execution foundation:** safe local browser runtimes, cloud runner orchestration, execution sessions and event streaming.
- [ ] **Phase 4 — Visual execution:** step controls, variable inspector, call stack, heap/data-structure views and timeline replay.
- [ ] **Phase 5 — Language coverage:** Python, C, C++, Java, R, HTML, CSS and JavaScript adapters.
- [ ] **Phase 6 — Debugging and learning tools:** breakpoints, watch expressions, explanations and guided lessons.
- [ ] **Phase 7 — Persistence and collaboration:** accounts, projects, autosave, sharing and deployment readiness.

## Architecture principles

1. Language adapters emit a common, versioned execution-event protocol.
2. Visualization is independent of language runtimes.
3. Browser and cloud execution are separate capabilities behind one interface.
4. Untrusted code is never executed inside the API process.
5. Runtime facts, inferred values and unavailable data are distinguished explicitly.

## Repository layout

```text
frontend/             React + TypeScript IDE
backend/              FastAPI application and API contracts
language-engines/     Language-specific adapters and future CVL engine
execution-runners/    Isolated runtime images and runner entrypoints
shared/               Event schemas and shared contracts
infrastructure/       Local development and deployment configuration
tests/                Cross-component tests
docs/                 Architecture and engineering decisions
```

## Run locally

See [docs/development.md](docs/development.md). The frontend runs at `http://localhost:5173`.

## Current limitations

The Phase 2 IDE is an editor/workspace foundation. The Run control is intentionally informational: it does not claim to execute code. Browser preview, real terminal processes, cloud execution, and live visualization require the isolated runtime and event pipeline planned for later phases.

## License

License not yet selected. All rights reserved unless a license is added to this repository.
