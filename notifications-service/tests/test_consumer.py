import json
from datetime import datetime, timezone

import pytest

from app.consumer import InvalidOrderMessage, build_notification, handle_order_placed_message
from app.models import Channel
from app.store import NotificationStore

FIXED_NOW = datetime(2026, 12, 2, 9, 0, tzinfo=timezone.utc)


def test_build_notification_formats_message_from_payload() -> None:
    notification = build_notification(
        {"orderId": "abc-123", "customerName": "Ava Chen"},
        now=FIXED_NOW,
    )

    assert notification.order_id == "abc-123"
    assert notification.message == "Thanks Ava Chen, your order abc-123 was placed."
    assert notification.channel == Channel.EMAIL
    assert notification.sent_at == FIXED_NOW


def test_build_notification_trims_whitespace() -> None:
    notification = build_notification({"orderId": "  abc-123 ", "customerName": " Ava "}, now=FIXED_NOW)

    assert notification.order_id == "abc-123"
    assert "Thanks Ava," in notification.message


@pytest.mark.parametrize(
    "payload",
    [
        {"customerName": "Ava"},
        {"orderId": "abc-123"},
        {"orderId": "", "customerName": "Ava"},
        {"orderId": 42, "customerName": "Ava"},
        {"orderId": "abc-123", "customerName": "   "},
    ],
)
def test_build_notification_rejects_missing_or_invalid_fields(payload: dict) -> None:
    with pytest.raises(InvalidOrderMessage):
        build_notification(payload)


def test_handle_message_stores_notification_from_json_bytes() -> None:
    store = NotificationStore()
    body = json.dumps({"orderId": "abc-123", "customerName": "Ava Chen"}).encode("utf-8")

    handle_order_placed_message(store, body)

    stored = store.list_newest_first()
    assert len(stored) == 1
    assert stored[0].order_id == "abc-123"


def test_handle_message_rejects_invalid_json() -> None:
    store = NotificationStore()

    with pytest.raises(InvalidOrderMessage, match="not valid JSON"):
        handle_order_placed_message(store, "{not json")

    assert store.list_newest_first() == []


def test_handle_message_rejects_non_object_json() -> None:
    store = NotificationStore()

    with pytest.raises(InvalidOrderMessage, match="JSON object"):
        handle_order_placed_message(store, "[1, 2, 3]")
