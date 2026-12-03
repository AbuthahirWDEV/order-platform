import os
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text

from app.config import Settings
from app.main import create_app
from app.store import NotificationStore

ROOT = Path(__file__).resolve().parent.parent


@pytest.fixture(scope="session")
def database_url() -> str:
    """Database tests need a real PostgreSQL. Set TEST_DATABASE_URL to enable them."""
    url = os.getenv("TEST_DATABASE_URL")
    if not url:
        pytest.skip("Set TEST_DATABASE_URL to run database tests.")
    return url


@pytest.fixture(scope="session")
def migrated_database(database_url: str) -> str:
    cfg = Config(str(ROOT / "alembic.ini"))
    cfg.set_main_option("script_location", str(ROOT / "migrations"))
    cfg.attributes["database_url"] = database_url
    command.upgrade(cfg, "head")
    return database_url


@pytest.fixture
def engine(migrated_database: str):
    eng = create_engine(migrated_database)
    with eng.begin() as connection:
        connection.execute(text("TRUNCATE notifications"))
    yield eng
    eng.dispose()


@pytest.fixture
def store(engine) -> NotificationStore:
    return NotificationStore(engine)


@pytest.fixture
def client(migrated_database: str, engine) -> TestClient:
    app = create_app(Settings(database_url=migrated_database, seed_sample_data=True))
    with TestClient(app) as test_client:
        yield test_client
