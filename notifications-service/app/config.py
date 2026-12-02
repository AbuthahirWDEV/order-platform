from __future__ import annotations

import os
from dataclasses import dataclass


def _env_bool(name: str, default: bool) -> bool:
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class Settings:
    """Runtime settings read from environment variables. Defaults suit local development."""

    seed_sample_data: bool = True
    # Reserved for Azure Service Bus (wired in the Service Bus phase). Read from Key Vault later.
    service_bus_connection_string: str | None = None
    order_placed_topic: str = "order-placed"

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            seed_sample_data=_env_bool("NOTIFICATIONS_SEED_SAMPLE_DATA", default=True),
            service_bus_connection_string=os.getenv("SERVICE_BUS_CONNECTION_STRING") or None,
            order_placed_topic=os.getenv("ORDER_PLACED_TOPIC", "order-placed"),
        )
