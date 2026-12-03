from __future__ import annotations

import os
from dataclasses import dataclass

from sqlalchemy.engine import URL


def _env_bool(name: str, default: bool) -> bool:
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _database_url_from_parts() -> str:
    """Builds the connection string from separate variables. Each one has a local default."""
    return URL.create(
        "postgresql+psycopg",
        username=os.getenv("DB_USER", "notifications_app"),
        password=os.getenv("DB_PASSWORD", ""),
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "5432")),
        database=os.getenv("DB_NAME", "notifications"),
    ).render_as_string(hide_password=False)


@dataclass(frozen=True)
class Settings:
    """Runtime settings read from environment variables. Defaults suit local development."""

    database_url: str = "postgresql+psycopg://notifications_app@localhost:5432/notifications"
    seed_sample_data: bool = True
    # Reserved for Azure Service Bus (wired in the Service Bus phase). Read from Key Vault later.
    service_bus_connection_string: str | None = None
    order_placed_topic: str = "order-placed"

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            # DATABASE_URL wins when set. Otherwise the URL is built from DB_* variables.
            database_url=os.getenv("DATABASE_URL") or _database_url_from_parts(),
            seed_sample_data=_env_bool("NOTIFICATIONS_SEED_SAMPLE_DATA", default=True),
            service_bus_connection_string=os.getenv("SERVICE_BUS_CONNECTION_STRING") or None,
            order_placed_topic=os.getenv("ORDER_PLACED_TOPIC", "order-placed"),
        )
