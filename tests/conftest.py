import os

import pytest
from sqlalchemy import create_engine, make_url, text

# Tests run against a separate "<db>_test" database so real data is never touched.
dev_url = make_url(os.environ["DATABASE_URL"])
test_url = dev_url.set(database=f"{dev_url.database}_test")

admin_engine = create_engine(dev_url, isolation_level="AUTOCOMMIT")
with admin_engine.connect() as conn:
    exists = conn.scalar(
        text("SELECT 1 FROM pg_database WHERE datname = :name"), {"name": test_url.database}
    )
    if not exists:
        conn.execute(text(f'CREATE DATABASE "{test_url.database}"'))
admin_engine.dispose()
os.environ["DATABASE_URL"] = test_url.render_as_string(hide_password=False)

from fastapi.testclient import TestClient  # noqa: E402

from app.config import get_settings  # noqa: E402
from app.database import Base, engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture
def client():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def admin():
    return {"X-API-Key": get_settings().admin_api_key}
