from __future__ import annotations

from sqlalchemy import Column, DateTime, Index, MetaData, String, Table, Text

# The table definition used by SQLAlchemy queries. Schema changes go through Alembic
# migrations in migrations/versions, and this definition must match them.
metadata = MetaData()

notifications = Table(
    "notifications",
    metadata,
    Column("id", String(36), primary_key=True),
    Column("order_id", String(64), nullable=False),
    Column("message", Text, nullable=False),
    Column("channel", String(16), nullable=False),
    Column("sent_at", DateTime(timezone=True), nullable=False),
    Index("ix_notifications_sent_at", "sent_at"),
)
