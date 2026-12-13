# Phase 5 — Web language execution and preview

## Delivered

- HTML, CSS and JavaScript workspace files are assembled into one live browser preview.
- JavaScript runs inside an opaque-origin iframe with scripts enabled but no same-origin, network, form, popup or top-level navigation permissions.
- A restrictive Content Security Policy blocks network connections and external resources by default.
- Console log, info, warning, error and runtime error messages are forwarded to the IDE Output panel.
- Backend capability endpoint explicitly reports browser-supported languages and native runtimes that remain unavailable.
- Removed unused Phase 2 imports that caused the Phase 4 frontend typecheck to fail.

## Runtime matrix

| Language | Status | Execution |
|---|---|---|
| Python | Available | Pyodide WebAssembly worker |
| HTML | Available | Sandboxed browser preview |
| CSS | Available | Sandboxed browser preview |
| JavaScript | Available | Sandboxed browser iframe |
| C | Not enabled | Awaiting isolated native runner |
| C++ | Not enabled | Awaiting isolated native runner |
| Java | Not enabled | Awaiting isolated JVM runner |
| R | Not enabled | Awaiting isolated R runner |

## Security notes

The preview iframe uses the sandbox attribute with only allow-scripts. It does not receive allow-same-origin. Its CSP defaults to no resources, permits inline styles/scripts for the user's local preview, and allows data/blob images. The preview is not a security boundary against browser vulnerabilities; do not treat it as a substitute for a hardened cloud execution service.

## Not included yet

- Native C/C++/Java/R compilation and execution.
- Full DOM/network-enabled website deployment preview.
- True debugger stepping across languages.
- Cloud execution and persistent filesystem.

