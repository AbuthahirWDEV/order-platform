from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import func, insert, select
from sqlalchemy.engine import Engine

from app.db import notifications
from app.models import Channel, Notification


class NotificationStore:
    """Stores and reads notifications in PostgreSQL. Each call uses its own short transaction."""

    def __init__(self, engine: Engine) -> None:
        self._engine = engine

    def add(self, notification: Notification) -> None:
        row = {
            "id": notification.id,
            "order_id": notification.order_id,
            "message": notification.message,
            "channel": notification.channel.value,
            "sent_at": notification.sent_at,
        }
        with self._engine.begin() as connection:
            connection.execute(insert(notifications).values(**row))

    def list_newest_first(self) -> list[Notification]:
        statement = select(notifications).order_by(notifications.c.sent_at.desc())
        with self._engine.connect() as connection:
            rows = connection.execute(statement).mappings().all()
        return [
            Notification(
                id=row["id"],
                order_id=row["order_id"],
                message=row["message"],
                channel=Channel(row["channel"]),
                sent_at=row["sent_at"],
            )
            for row in rows
        ]

    def count(self) -> int:
        with self._engine.connect() as connection:
            return connection.execute(select(func.count()).select_from(notifications)).scalar_one()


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


def seed_if_empty(store: NotificationStore) -> None:
    """Inserts the sample rows only when the table is empty, so restarts don't duplicate them."""
    if store.count() == 0:
        for item in sample_notifications():
            store.add(item)
