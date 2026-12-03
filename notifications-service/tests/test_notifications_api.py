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


def test_list_notifications_empty_when_seeding_disabled(migrated_database: str, engine) -> None:
    app = create_app(Settings(database_url=migrated_database, seed_sample_data=False))
    with TestClient(app) as client:
        response = client.get("/api/notifications")

    assert response.status_code == 200
    assert response.json() == []


def test_healthz_reports_ok(client: TestClient) -> None:
    response = client.get("/healthz")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_create_notification_is_saved_and_listed(client: TestClient) -> None:
    response = client.post(
        "/api/notifications",
        json={"orderId": "ord-42", "customerName": "Ava Chen"},
    )

    assert response.status_code == 201
    created = response.json()
    assert created["orderId"] == "ord-42"
    assert created["channel"] == "email"
    assert "Ava Chen" in created["message"]

    listed = client.get("/api/notifications").json()
    assert listed[0]["id"] == created["id"]


def test_create_notification_rejects_blank_customer_name(client: TestClient) -> None:
    response = client.post(
        "/api/notifications",
        json={"orderId": "ord-42", "customerName": "   "},
    )

    assert response.status_code == 422
