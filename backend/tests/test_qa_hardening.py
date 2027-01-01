"""Regression tests for pre-launch QA hardening."""

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core import security
from app.core.config import settings
from app.core.db import Base, get_db
from app.main import app
from app.routers.profile import StickerIn
from app.services import clerk, moderation
from app.services.badges import ALWAYS_AVAILABLE_STICKERS


@pytest.fixture()
def client(monkeypatch):
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def _get_db():
        db = Session()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = _get_db
    monkeypatch.setattr(
        security,
        "read_clerk_token",
        lambda token: token if token else None,
    )
    monkeypatch.setattr(clerk, "verified_email", lambda cid: f"{cid}@example.com")
    monkeypatch.setattr(clerk, "delete_user", lambda cid: None)
    monkeypatch.setattr(settings, "groq_api_key", "test-key")
    monkeypatch.setattr(
        moderation,
        "classify",
        lambda items: {"verdict": "allow", "category": None},
    )

    with TestClient(app) as c:
        yield c

    app.dependency_overrides.clear()


def _hdr(cid: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {cid}"}


def _setup_user(client: TestClient, cid: str, username: str, age_band: str = "18+"):
    r = client.post(
        "/api/auth/setup",
        headers=_hdr(cid),
        json={"username": username, "age_band": age_band, "accepted_rules": True},
    )
    assert r.status_code == 201, r.text


def test_export_includes_profile_stickers(client: TestClient):
    _setup_user(client, "u1", "stickerfan")
    sticker_id = sorted(ALWAYS_AVAILABLE_STICKERS)[0]
    put = client.put(
        "/api/profile/me",
        headers=_hdr("u1"),
        json={
            "display_name": "Sticker Fan",
            "stickers": [{"id": sticker_id, "x": 25.5, "y": 40.0, "rot": -10.0}],
        },
    )
    assert put.status_code == 200, put.text

    exp = client.get("/api/auth/export", headers=_hdr("u1"))
    assert exp.status_code == 200
    data = exp.json()
    assert data["profile"]["stickers"] == [
        {"id": sticker_id, "x": 25.5, "y": 40.0, "rot": -10.0}
    ]


def test_sticker_rejects_non_finite_numbers():
    sticker_id = sorted(ALWAYS_AVAILABLE_STICKERS)[0]
    for bad in [
        {"id": sticker_id, "x": float("nan"), "y": 10, "rot": 0},
        {"id": sticker_id, "x": 10, "y": float("inf"), "rot": 0},
        {"id": sticker_id, "x": 10, "y": 10, "rot": float("-inf")},
    ]:
        with pytest.raises(ValidationError):
            StickerIn(**bad)


def test_club_posts_endpoint_returns_threads_for_peek_and_enforces_gates(
    client: TestClient,
):
    _setup_user(client, "a1", "adultone", "18+")
    _setup_user(client, "a2", "adulttwo", "18+")
    _setup_user(client, "a3", "adultthree", "18+")
    _setup_user(client, "t1", "teenone", "16-17")

    created = client.post(
        "/api/clubs",
        headers=_hdr("a1"),
        json={
            "name": "Maker Bench",
            "description": "Invite club for adult hardware builders.",
            "visibility": "invite",
        },
    )
    assert created.status_code == 201
    slug = created.json()["slug"]
    detail = client.get(f"/api/clubs/{slug}", headers=_hdr("a1")).json()
    code = detail["invite_code"]
    assert code and len(code) >= 20

    # Teen cannot join 18+ invite-only club
    teen_join = client.post(f"/api/clubs/invite/{code}/join", headers=_hdr("t1"))
    assert teen_join.status_code == 403

    # Cannot post before 3 members
    early = client.post(
        f"/api/clubs/{slug}/posts",
        headers=_hdr("a1"),
        json={"body": "Too early"},
    )
    assert early.status_code == 403

    # 2 more 18+ members join -> posting opens
    assert client.post(f"/api/clubs/invite/{code}/join", headers=_hdr("a2")).status_code == 200
    assert client.post(f"/api/clubs/invite/{code}/join", headers=_hdr("a3")).status_code == 200

    posted = client.post(
        f"/api/clubs/{slug}/posts",
        headers=_hdr("a1"),
        json={"body": "First real club thread!"},
    )
    assert posted.status_code == 201

    posts = client.get(f"/api/clubs/{slug}/posts", headers=_hdr("a1"))
    assert posts.status_code == 200
    assert any(p["body"] == "First real club thread!" for p in posts.json())


def test_moderation_fails_closed_without_api_key(client: TestClient, monkeypatch):
    monkeypatch.setattr(settings, "groq_api_key", "")
    monkeypatch.setattr(settings, "moderation_fail_open", False)
    r = client.post(
        "/api/auth/setup",
        headers=_hdr("failclosed1"),
        json={"username": "failclosed1", "age_band": "18+", "accepted_rules": True},
    )
    assert r.status_code == 503
