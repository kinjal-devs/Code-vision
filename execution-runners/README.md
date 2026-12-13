# Execution Runners

This directory is reserved for isolated cloud runner images and entrypoints. User-submitted code must never execute inside the FastAPI process. Each runner must be disposable, non-root, resource-limited, network-denied by default, and cleaned up after each session. No runnable untrusted-code runner is shipped in Phase 1.
