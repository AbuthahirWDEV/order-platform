from __future__ import annotations

from fastapi import APIRouter, Request

from app.models import Notification
from app.store import NotificationStore

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


@router.get("", response_model=list[Notification], summary="List notifications, newest first.")
def list_notifications(request: Request) -> list[Notification]:
    store: NotificationStore = request.app.state.store
    return store.list_newest_first()
