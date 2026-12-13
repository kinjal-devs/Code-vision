from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_execution_capabilities_expose_browser_python() -> None:
    response = client.get("/api/execution/capabilities")
    assert response.status_code == 200
    payload = response.json()
    assert payload["protocolVersion"] == "1.0.0"
    assert payload["browser"]["python"]["available"] is True
    assert payload["cloud"]["available"] is False
