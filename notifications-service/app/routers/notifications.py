from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

from app.consumer import InvalidOrderMessage, build_notification
from app.models import Notification
from app.store import NotificationStore

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


class CreateNotificationRequest(BaseModel):
    """Sent by the orders service after an order is saved. JSON fields are camelCase."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    order_id: str
    customer_name: str


@router.get("", response_model=list[Notification], summary="List notifications, newest first.")
def list_notifications(request: Request) -> list[Notification]:
    store: NotificationStore = request.app.state.store
    return store.list_newest_first()


@router.post(
    "",
    response_model=Notification,
    status_code=status.HTTP_201_CREATED,
    summary="Create a notification for an order and save it to the database.",
)
def create_notification(body: CreateNotificationRequest, request: Request) -> Notification:
    store: NotificationStore = request.app.state.store
    try:
        notification = build_notification({"orderId": body.order_id, "customerName": body.customer_name})
    except InvalidOrderMessage as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
    store.add(notification)
    return notification
