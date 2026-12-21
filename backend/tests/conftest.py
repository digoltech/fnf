import os
import tempfile
from importlib import import_module
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sandbox = tempfile.TemporaryDirectory()
os.environ.update(
    DATABASE_URL="sqlite:///" + (Path(sandbox.name) / "tests.db").as_posix(),
    RUNTIME="inline",
    AI_MODEL="",
    AI_KEY="",
    REDIS_URL="",
    SECURE_COOKIE="false",
)
app = import_module("app.main").app
db = import_module("app.db")


@pytest.fixture
def client():
    db.meta.create_all(db.engine)
    with TestClient(app, headers={"X-FnF": "1"}) as c:
        yield c
    db.meta.drop_all(db.engine)
    db.engine.dispose()
