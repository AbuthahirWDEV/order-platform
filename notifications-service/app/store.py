from __future__ import annotations

import threading
from datetime import datetime, timedelta, timezone

from app.models import Channel, Notification


class NotificationStore:
    """
    Thread-safe in-memory store. Uvicorn may serve requests from several threads,
    so every access is guarded by a lock. A database-backed store replaces it later.
    """

    def __init__(self, notifications: list[Notification] | None = None) -> None:
        self._lock = threading.Lock()
        self._items: list[Notification] = list(notifications or [])

    def add(self, notification: Notification) -> None:
        with self._lock:
            self._items.append(notification)

    def list_newest_first(self) -> list[Notification]:
        with self._lock:
            return sorted(self._items, key=lambda item: item.sent_at, reverse=True)


def sample_notifications(now: datetime | None = None) -> list[Notification]:
    """Fixed sample data for local development and tests."""
    current = now or datetime.now(timezone.utc)
    return [
        Notification(
            id="aaaaaaaa-0000-4000-8000-000000000001",
            order_id="1b2c3d4e-0000-4000-8000-000000000001",
            message="Thanks Ava Chen, your order has shipped.",
            channel=Channel.EMAIL,
            sent_at=current - timedelta(days=2),
        ),
        Notification(
            id="aaaaaaaa-0000-4000-8000-000000000002",
            order_id="9f8e7d6c-0000-4000-8000-000000000002",
            message="Order received. We will confirm it shortly.",
            channel=Channel.SMS,
            sent_at=current - timedelta(hours=3),
        ),
    ]
