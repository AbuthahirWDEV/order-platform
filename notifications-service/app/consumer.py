"""
Order-placed message handling.

This module holds the parsing and storage logic that a Service Bus subscriber will call.
The Azure connection is intentionally not included yet. The Service Bus phase connects
a receiver to `handle_order_placed_message`. Until then, tests and local runs call it directly.
"""

from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from typing import Any

from app.models import Channel, Notification
from app.store import NotificationStore


class InvalidOrderMessage(ValueError):
    """Raised when an order-placed message is missing required fields or is malformed."""


def build_notification(payload: dict[str, Any], now: datetime | None = None) -> Notification:
    """Turns an order-placed payload into a customer notification."""
    order_id = payload.get("orderId")
    customer_name = payload.get("customerName")

    if not isinstance(order_id, str) or not order_id.strip():
        raise InvalidOrderMessage("Field 'orderId' is required and must be a non-empty string.")
    if not isinstance(customer_name, str) or not customer_name.strip():
        raise InvalidOrderMessage("Field 'customerName' is required and must be a non-empty string.")

    return Notification(
        id=str(uuid.uuid4()),
        order_id=order_id.strip(),
        message=f"Thanks {customer_name.strip()}, your order {order_id.strip()} was placed.",
        channel=Channel.EMAIL,
        sent_at=now or datetime.now(timezone.utc),
    )


def handle_order_placed_message(store: NotificationStore, body: bytes | str) -> Notification:
    """Parses a raw message body, creates the notification, and stores it."""
    try:
        payload = json.loads(body)
    except json.JSONDecodeError as exc:
        raise InvalidOrderMessage("Message body is not valid JSON.") from exc

    if not isinstance(payload, dict):
        raise InvalidOrderMessage("Message body must be a JSON object.")

    notification = build_notification(payload)
    store.add(notification)
    return notification
