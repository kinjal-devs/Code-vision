# Phase 4 — Visual execution workbench

## Delivered

- Responsive execution workbench with a polished dark, cyan-accented visual hierarchy.
- Event timeline with selectable events and previous/next controls.
- Live-follow mode that follows the newest captured event.
- Variable snapshots reconstructed from observed Python variable events.
- Call-stack view reconstructed from observed function enter/exit events.
- Current event detail card with source line and payload.
- Clear empty states and event-count indicators.

## Important behavior

This phase adds event replay, not a pause-capable debugger. Python continues running in its WebAssembly worker and the UI lets users inspect the event history after or while it is captured. Rewinding the selected event does not rewind the Python process. Values are the runtime's observed repr snapshots and may be truncated.

## Not included yet

- True step-by-step execution control or breakpoints.
- Heap/reference graphs and rich collection visualizations.
- HTML/CSS/JavaScript live preview.
- C, C++, Java and R runtime adapters.
- Cloud execution.

## Verification

Run npm run typecheck, npm run test, and npm run build in frontend/.
