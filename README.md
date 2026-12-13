# CodeVision

**See the logic. Understand the execution.**

CodeVision is a multi-language programming environment that turns program execution into an interactive visual experience.

## Development phases

- [x] **Phase 1 — Foundation:** monorepo structure, React + TypeScript + Vite, FastAPI, shared event protocol, local infrastructure and CI.
- [x] **Phase 2 — IDE workspace:** Monaco editor, file explorer, editable starter files, tabs, language-aware syntax highlighting, terminal/output/problems panels, and visualizer/preview workspaces.
- [x] **Phase 3 — Execution foundation (browser):** Python WebAssembly worker, bounded execution, stdout/stderr capture, runtime event streaming and capability API. Cloud runner remains disabled until hardened disposable infrastructure is deployed.
- [x] **Phase 4 — Visual execution foundation:** event replay controls, selectable timeline, variable snapshots, call-stack view and responsive visualizer workbench. Replay inspects captured events; true runtime pausing and heap graphs remain future enhancements.
- [x] **Phase 5 — Web language coverage:** isolated HTML/CSS preview, JavaScript execution inside a sandboxed opaque-origin iframe, console/error forwarding, and explicit runtime capability reporting.
- [ ] **Phase 5b — Native language runners:** C, C++, Java and R need dedicated disposable runtime containers; these are deliberately reported as unavailable until that secure runner infrastructure exists.
- [x] **Phase 6 — Debugging and learning tools (foundation):** editor breakpoint markers, safe variable watches, event explanations and guided lesson checklists. Breakpoints are visual markers and do not pause the runtime yet.\n- [x] **Phase 6b — Interactive code tutor:** Python `if`/`while` condition outcomes and `for`/`while` iteration events, variable-change explanations, replay controls, editor line navigation, and an HTML DOM tree beside the isolated web preview. Explanations are generated from observed runtime events; a connected generative-AI tutor is not yet implemented.
- [ ] **Phase 7 — Persistence and collaboration:** accounts, projects, autosave, sharing and deployment readiness.

## Phase 6 scope

Phase 6 adds editor-side breakpoint markers, identifier-only watch expressions (no arbitrary expression evaluation), plain-language explanations for captured runtime events, and three guided learning checklists. These tools inspect captured Python runtime events. They do not provide true pause/resume, step-over, conditional breakpoints, or runtime mutation.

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

The IDE can execute Python locally in a Pyodide WebAssembly worker, replay captured Python execution events with condition and loop explanations, and preview HTML/CSS with JavaScript in a sandboxed opaque-origin iframe with a parsed DOM tree. C, C++, Java and R execution, cloud execution and a real shell are not enabled yet. The API process never executes submitted source.

## License

License not yet selected. All rights reserved unless a license is added to this repository.
