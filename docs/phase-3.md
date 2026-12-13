# Phase 3 — Execution Foundation

## Delivered
- Python execution in Pyodide WebAssembly, inside a dedicated browser Web Worker.
- Source is executed locally; code is not uploaded to the CodeVision API.
- Captured stdout and stderr are displayed in the IDE output panel.
- Shared protocol v1.0.0 events: program start/finish, line execution, variable create/update, function enter/exit, loop iteration and exceptions.
- Bounded source size (20,000 characters), execution time (8 seconds after runtime initialization) and event count (2,500).
- Runtime worker is terminated on timeout or completion.
- API capability endpoint reports browser Python availability and explicitly reports cloud execution as disabled.

## Run behavior
1. Select a Python file and press Run.
2. The browser loads Pyodide from its CDN on first use.
3. The worker executes the file and streams output/events to the IDE.
4. Non-Python languages show a clear not-yet-supported notice.

## Security and limitations
- The API server does not execute user code.
- WebAssembly worker isolation protects server resources, but it is not a substitute for a hardened OS sandbox against browser/runtime vulnerabilities.
- Pyodide requires an internet connection on first load.
- The 8-second program timer begins after the runtime reports ready; first-time runtime download is outside that timer.
- Input(), native packages, filesystem persistence, and interactive terminal input are not implemented.
- Cloud execution remains disabled. It must only be enabled after a disposable runner with no network by default, strict CPU/memory/PID/time limits, read-only root filesystem, dropped capabilities and no secrets is deployed.
- C, C++, Java, R, HTML/CSS/JS execution and the full step debugger are later phases.

## Verification
- Backend test verifies the capability contract.
- Frontend CI typecheck/build/test validates the IDE integration.
