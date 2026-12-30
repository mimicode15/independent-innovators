from datetime import datetime, timedelta, timezone
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core import storage
from app.core.db import Base, get_db
from app.main import app
from app.models.blog import BlogPost
from app.models.club import Club, ClubMember
from app.models.idea import Idea, IdeaVote
from app.models.project import Project
from app.models.user import User
from app.routers.auth import current_user
from app.routers.profile import StickerIn

# Valid 1x1 transparent PNG
SMALL_PNG = (
    b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
    b"\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01"
    b"\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB\x60\x82"
)


@compiles(JSONB, "sqlite")
def _compile_jsonb_sqlite(element, compiler, **kw):
    return "JSON"


@pytest.fixture()
def test_env():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    db = TestingSession()

    user = User(
        clerk_id="user_test_1",
        email="joy@example.com",
        username="joy",
        age_band="18+",
        role="member",
        status="active",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    def _override_db():
        yield db

    def _override_user():
        return user

    app.dependency_overrides[get_db] = _override_db
    app.dependency_overrides[current_user] = _override_user
    client = TestClient(app)
    try:
        yield client, db, user
    finally:
        app.dependency_overrides.clear()
        db.close()
        engine.dispose()


def test_upload_png_logo_and_banner_mocked_storage(test_env):
    client, db, user = test_env
    with patch(
        "app.routers.profile.save_image",
        return_value="https://cdn.example.com/0123456789abcdef0123456789abcdef.png",
    ) as mock_save:
        r = client.post(
            "/api/profile/me/image?kind=logo",
            files={"file": ("logo.png", SMALL_PNG, "image/png")},
        )
        assert r.status_code == 200
        body = r.json()
        assert body["logo_url"] == "https://cdn.example.com/0123456789abcdef0123456789abcdef.png"
        mock_save.assert_called_once_with(SMALL_PNG)

    with patch(
        "app.routers.profile.save_image",
        return_value="https://cdn.example.com/abcdef0123456789abcdef0123456789.png",
    ):
        r2 = client.post(
            "/api/profile/me/image?kind=banner",
            files={"file": ("banner.png", SMALL_PNG, "image/png")},
        )
        assert r2.status_code == 200
        assert r2.json()["banner_url"].endswith(".png")


def test_upload_rejects_bad_image_with_400(test_env):
    client, _, _ = test_env
    r = client.post(
        "/api/profile/me/image?kind=logo",
        files={"file": ("bad.txt", b"not an image", "text/plain")},
    )
    assert r.status_code == 400
    assert "PNG, JPG, or WebP" in r.json()["detail"]


def test_storage_invalid_endpoint_returns_502_not_500():
    with (
        patch.object(storage.settings, "r2_bucket", "test-bucket"),
        patch.object(storage.settings, "r2_endpoint_url", "not-a-valid-url"),
        patch.object(storage.settings, "r2_public_url", "https://cdn.example.com"),
        patch.object(storage.settings, "r2_access_key_id", "key"),
        patch.object(storage.settings, "r2_secret_access_key", "secret"),
    ):
        storage._r2_client.cache_clear()
        with pytest.raises(storage.HTTPException) as exc:
            storage.save_image(SMALL_PNG)
        assert exc.value.status_code == 502


def test_badges_real_earning(test_env):
    client, db, user = test_env

    r = client.get("/api/profiles/joy/badges")
    assert r.status_code == 200
    badges = {b["id"]: b for b in r.json()["badges"]}
    assert set(badges.keys()) == {
        "ship_it",
        "idea_garden",
        "crew_found",
        "build_streak",
        "club_unlocked",
    }
    assert all(not b["earned"] for b in badges.values())

    now = datetime.now(timezone.utc)
    db.add(
        Project(
            owner_id=user.id,
            name="Pocket Synth",
            slug="pocket-synth",
            short_description="Tiny synth",
            category="Coding",
            logo_url="/uploads/a.png",
            created_at=now,
        )
    )
    idea = Idea(author_id=user.id, title="Skill swap", body="Swap skills", tags=[], created_at=now)
    db.add(idea)
    db.flush()
    for i in range(10):
        voter = User(
            clerk_id=f"voter_{i}",
            email=f"v{i}@example.com",
            username=f"voter{i}",
            age_band="18+",
            role="member",
            status="active",
        )
        db.add(voter)
        db.flush()
        db.add(IdeaVote(idea_id=idea.id, user_id=voter.id))

    club = Club(
        owner_id=user.id,
        name="Hardware Lab",
        slug="hardware-lab",
        description="Build stuff",
        visibility="invite",
        invite_code="INV12345",
    )
    db.add(club)
    db.flush()
    db.add(ClubMember(club_id=club.id, user_id=user.id))
    for i in range(2):
        other = db.query(User).filter_by(username=f"voter{i}").one()
        db.add(ClubMember(club_id=club.id, user_id=other.id))

    for d in range(3):
        ts = now - timedelta(days=d)
        db.add(
            BlogPost(
                author_id=user.id,
                title=f"Day {d}",
                slug=f"day-{d}",
                body="Ship log",
                is_public=True,
                created_at=ts,
                updated_at=ts,
            )
        )
    db.commit()

    r2 = client.get("/api/profile/me/badges")
    assert r2.status_code == 200
    badges2 = {b["id"]: b for b in r2.json()["badges"]}
    assert badges2["ship_it"]["earned"] is True
    assert badges2["idea_garden"]["earned"] is True
    assert badges2["crew_found"]["earned"] is True
    assert badges2["club_unlocked"]["earned"] is True
    assert badges2["build_streak"]["earned"] is True
    assert badges2["build_streak"]["value"] >= 3


def test_stickers_validation_and_persistence(test_env):
    client, db, user = test_env

    st = StickerIn(id="indie_100", x=150, y=-10, rot=90)
    assert st.x == 100.0
    assert st.y == 0.0
    assert st.rot == 45.0

    with patch("app.routers.profile.moderate"):
        r_bad = client.put(
            "/api/profile/me",
            json={"stickers": [{"id": "ship_it", "x": 20, "y": 30, "rot": 5}]},
        )
        assert r_bad.status_code == 400

        r_ok = client.put(
            "/api/profile/me",
            json={"stickers": [{"id": "indie_100", "x": 120, "y": -5, "rot": -60}]},
        )
        assert r_ok.status_code == 200
        saved = r_ok.json()["stickers"]
        assert saved == [{"id": "indie_100", "x": 100.0, "y": 0.0, "rot": -45.0}]
