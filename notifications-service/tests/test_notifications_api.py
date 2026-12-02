from datetime import datetime

from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


def test_list_notifications_returns_camel_case_json(client: TestClient) -> None:
    response = client.get("/api/notifications")

    assert response.status_code == 200
    body = response.json()
    assert isinstance(body, list)
    assert len(body) >= 1
    first = body[0]
    assert {"id", "orderId", "message", "channel", "sentAt"} <= first.keys()
    assert first["channel"] in {"email", "sms"}


def test_list_notifications_is_newest_first(client: TestClient) -> None:
    body = client.get("/api/notifications").json()

    timestamps = [datetime.fromisoformat(item["sentAt"]) for item in body]
    assert timestamps == sorted(timestamps, reverse=True)


def test_list_notifications_empty_when_seeding_disabled() -> None:
    app = create_app(Settings(seed_sample_data=False))
    with TestClient(app) as client:
        response = client.get("/api/notifications")

    assert response.status_code == 200
    assert response.json() == []


def test_healthz_reports_ok(client: TestClient) -> None:
    response = client.get("/healthz")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
