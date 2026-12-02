import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


@pytest.fixture
def client() -> TestClient:
    app = create_app(Settings(seed_sample_data=True))
    with TestClient(app) as test_client:
        yield test_client
