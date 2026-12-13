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
            }
        },
        "cloud": {
            "available": False,
            "reason": "A hardened disposable runner service is required before cloud execution can be enabled.",
        },
    }
