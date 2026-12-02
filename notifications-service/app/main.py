from __future__ import annotations

from fastapi import FastAPI

from app.config import Settings
from app.routers import notifications
from app.store import NotificationStore, sample_notifications


def create_app(settings: Settings | None = None) -> FastAPI:
    """Application factory. Tests pass explicit settings instead of relying on environment variables."""
    resolved = settings or Settings.from_env()

    app = FastAPI(
        title="Notifications Service",
        version="1.0.0",
        description="Lists notifications generated when orders are placed.",
    )
    app.state.settings = resolved
    app.state.store = NotificationStore(sample_notifications() if resolved.seed_sample_data else [])

    @app.get("/healthz", tags=["health"], summary="Liveness and readiness probe.")
    def healthz() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(notifications.router)
    return app


app = create_app()
