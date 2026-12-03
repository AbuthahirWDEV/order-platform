from datetime import datetime, timedelta, timezone

from app.models import Channel, Notification
from app.store import NotificationStore


def _notification(message: str, hours_ago: int) -> Notification:
    return Notification(
        id=message,
        order_id="order",
        message=message,
        channel=Channel.SMS,
        sent_at=datetime(2026, 12, 2, tzinfo=timezone.utc) - timedelta(hours=hours_ago),
    )


def test_list_newest_first_orders_by_sent_at_descending(store: NotificationStore) -> None:
    store.add(_notification("old", hours_ago=10))
    store.add(_notification("new", hours_ago=1))

    assert [item.message for item in store.list_newest_first()] == ["new", "old"]


def test_add_persists_notification(store: NotificationStore) -> None:
    store.add(_notification("first", hours_ago=1))

    stored = store.list_newest_first()
    assert len(stored) == 1
    assert stored[0].channel == Channel.SMS
    assert stored[0].sent_at.tzinfo is not None


def test_count_reflects_rows(store: NotificationStore) -> None:
    assert store.count() == 0
    store.add(_notification("only", hours_ago=1))
    assert store.count() == 1
