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


def test_list_newest_first_orders_by_sent_at_descending() -> None:
    store = NotificationStore(
        [_notification("old", hours_ago=10), _notification("new", hours_ago=1)]
    )

    assert [item.message for item in store.list_newest_first()] == ["new", "old"]


def test_add_appends_to_store() -> None:
    store = NotificationStore()

    store.add(_notification("first", hours_ago=1))

    assert len(store.list_newest_first()) == 1
