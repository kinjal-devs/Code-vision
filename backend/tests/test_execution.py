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
\n\ndef test_execution_capabilities_expose_web_preview_and_native_status() -> None:
    payload = client.get("/api/execution/capabilities").json()
    assert payload["browser"]["javascript"]["available"] is True
    assert payload["browser"]["html"]["available"] is True
    assert payload["browser"]["css"]["available"] is True
    assert payload["native"]["c"]["available"] is False
    assert payload["native"]["cpp"]["available"] is False
    assert payload["native"]["java"]["available"] is False
    assert payload["native"]["r"]["available"] is False
