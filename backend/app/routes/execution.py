from fastapi import APIRouter

router = APIRouter(prefix="/execution", tags=["execution"])


@router.get("/capabilities")
async def execution_capabilities() -> dict:
    """Expose runtime availability without accepting or executing submitted source."""
    return {
        "protocolVersion": "1.0.0",
        "browser": {
            "python": {
                "available": True,
                "runtime": "Pyodide WebAssembly",
                "mode": "local",
                "isolation": "dedicated browser worker",
                "limits": {"sourceCharacters": 20000, "executionSeconds": 8, "events": 2500},
            },
            "javascript": {
                "available": True,
                "runtime": "sandboxed iframe",
                "mode": "local",
                "isolation": "opaque-origin iframe with restrictive CSP",
            },
            "html": {"available": True, "runtime": "sandboxed browser preview", "mode": "local"},
            "css": {"available": True, "runtime": "sandboxed browser preview", "mode": "local"},
        },
        "native": {
            "c": {"available": False, "reason": "Requires a hardened disposable native-code runner."},
            "cpp": {"available": False, "reason": "Requires a hardened disposable native-code runner."},
            "java": {"available": False, "reason": "Requires a hardened disposable JVM runner."},
            "r": {"available": False, "reason": "Requires a hardened disposable R runtime."},
        },
            "javascript": {"available": True, "runtime": "sandboxed iframe", "mode": "local", "isolation": "opaque-origin iframe with restrictive CSP"},
            "html": {"available": True, "runtime": "sandboxed browser preview", "mode": "local"},
            "css": {"available": True, "runtime": "sandboxed browser preview", "mode": "local"},
        },
        "native": {
            "c": {"available": False, "reason": "Requires a hardened disposable native-code runner."},
            "cpp": {"available": False, "reason": "Requires a hardened disposable native-code runner."},
            "java": {"available": False, "reason": "Requires a hardened disposable JVM runner."},
            "r": {"available": False, "reason": "Requires a hardened disposable R runtime."},
        },
        "cloud": {
            "available": False,
            "reason": "A hardened disposable runner service is required before cloud execution can be enabled.",
        },
    }
