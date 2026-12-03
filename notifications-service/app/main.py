from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy import create_engine

from app.config import Settings
from app.routers import notifications
from app.store import NotificationStore, seed_if_empty


def create_app(settings: Settings | None = None) -> FastAPI:
    """Application factory. Tests pass explicit settings instead of relying on environment variables.

    The schema is owned by Alembic migrations. Run `alembic upgrade head` before starting the app.
    create_engine does not connect yet, so importing this module needs no running database.
    """
    resolved = settings or Settings.from_env()
    engine = create_engine(resolved.database_url, pool_pre_ping=True)
    store = NotificationStore(engine)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        if resolved.seed_sample_data:
            seed_if_empty(store)
        yield
        engine.dispose()

    app = FastAPI(
        title="Notifications Service",
        version="1.0.0",
        description="Lists notifications generated when orders are placed.",
        lifespan=lifespan,
    )
    app.state.settings = resolved
    app.state.engine = engine
    app.state.store = store

    @app.get("/healthz", tags=["health"], summary="Liveness and readiness probe.")
    def healthz() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(notifications.router)
    return app


app = create_app()
