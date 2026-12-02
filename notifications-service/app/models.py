from __future__ import annotations

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class Channel(str, Enum):
    EMAIL = "email"
    SMS = "sms"


class Notification(BaseModel):
    """A notification as returned by the API. Field names serialize to camelCase."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, frozen=True)

    id: str
    order_id: str
    message: str
    channel: Channel
    sent_at: datetime
