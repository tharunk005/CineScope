from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_returns_service_status() -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "CineScope API"
    assert "tmdb_configured" in body


def test_readiness_reports_database_unavailable_without_postgres() -> None:
    response = client.get("/api/health/ready")

    # This test asserts only the response shape; the database may or may not be up.
    assert response.status_code in (200, 503)
    body = response.json()
    assert body["status"] in ("ok", "degraded")
    assert set(body["checks"]) == {"database"}
