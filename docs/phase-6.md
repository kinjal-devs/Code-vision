# Phase 6 — Debugging and learning tools

## Delivered
- Toggle a visual breakpoint marker at the current Monaco editor cursor line; list, navigate to, and remove markers.
- Watch simple variable identifiers using values reconstructed from the selected Python event snapshot. Arbitrary expressions are not evaluated.
- Plain-language explanation for common runtime event kinds.
- Three guided lesson checklists covering variables, function calls, and loops.
- UI clearly distinguishes editor markers and post-run event replay from a true live debugger.

## Current limitations
- Breakpoints do not pause execution or alter runtime behavior.
- No step-over/step-into, conditional breakpoints, stack-frame selection, or variable mutation.
- Watches support simple identifiers only and use the selected event snapshot.
- Live execution tracing remains available for Python; HTML/CSS/JavaScript preview and native runner availability are unchanged.
