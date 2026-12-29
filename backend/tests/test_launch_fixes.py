from fastapi.testclient import TestClient

from app.core.db import engine
from app.main import app


def test_db_engine_pool_resilience():
    assert engine.pool._pre_ping is True
    assert engine.pool._recycle == 300


def test_health_accepts_get_and_head():
    client = TestClient(app)
    r_get = client.get("/api/health")
    assert r_get.status_code == 200
    assert r_get.json() == {"ok": True}

    r_head = client.head("/api/health")
    assert r_head.status_code == 200
