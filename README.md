# CodeVision

**See the logic. Understand the execution.**

CodeVision is a multi-language programming environment that turns program execution into an interactive visual experience.

## Phase 1 — Foundation

This repository is being established as a modular monorepo for:

- A React + TypeScript + Vite web application.
- A FastAPI backend.
- Shared, versioned execution-event contracts.
- Language adapters for Python, C, C++, Java, R, and web technologies.
- Secure browser and cloud execution modes.
- PostgreSQL persistence and Redis-backed coordination.

## Architecture principles

1. Language adapters emit a common, versioned event protocol.
2. The visualization layer is independent of language runtimes.
3. Browser and cloud execution are separate capabilities behind one execution interface.
4. Untrusted code is never executed inside the API process.
5. Runtime facts, inferred values, and unavailable data must be distinguished explicitly.

## Repository layout

```text
frontend/             React + TypeScript application
backend/              FastAPI application and API contracts
language-engines/     Language-specific adapters and future CVL engine
execution-runners/    Isolated runtime images and runner entrypoints
shared/               Event schemas and shared contracts
infrastructure/       Local development and deployment configuration
tests/                Cross-component tests
docs/                 Architecture and engineering decisions
```

## Development status

- [x] Phase 1 repository initialization
- [x] Frontend and backend scaffolding
- [x] Shared event protocol
- [x] Local development infrastructure
- [x] Foundation tests and documentation

See [docs/architecture.md](docs/architecture.md), [docs/phase-1.md](docs/phase-1.md), [docs/development.md](docs/development.md), and [docs/security.md](docs/security.md).

## Security notice

Execution of user-submitted programs is not enabled by this foundation. Before enabling it, CodeVision must use isolated, disposable execution environments with strict CPU, memory, time, filesystem, process, and network restrictions.

## License

License not yet selected. All rights reserved unless a license is added to this repository.
