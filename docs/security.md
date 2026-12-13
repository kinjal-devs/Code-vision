# Security Baseline

Code execution is intentionally not implemented in Phase 1. Before cloud execution ships, runners need a separate isolation boundary, non-root identity, read-only base filesystem, bounded scratch space, CPU/memory/process/time limits, syscall restrictions, network denial by default, no host Docker socket, no inherited secrets, and guaranteed cleanup. Pin and regularly rebuild runner images.

Browser runtimes must run in workers or sandboxed frames with restrictive Content Security Policy. Browser execution is not a substitute for cloud isolation. Validate user-controlled inputs, configure CORS explicitly, and keep production secrets in a deployment secret manager.
