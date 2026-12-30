"""Tests for profile image uploads, stickers, and badge earning."""

from datetime import date, datetime, timedelta, timezone
from io import BytesIO
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.db import Base, get_db
from app.main import app
from app.models.blog import BlogPost
from app.models.club import Club, ClubMember
from app.models.idea import Idea, IdeaVote
from app.models.profile import Profile
from app.models.project import Project
from app.models.user import User
from app.routers.auth import current_user
from app.services.badges import compute_streak_days


def make_png_bytes(size=(32, 32), color=(17, 122, 122, 255)) -> bytes:
    buf = BytesIO()
    Image.new("RGBA", size, color).save(buf, format="PNG")
    return buf.getvalue()


@pytest.fixture()
def test_env():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, autoflush=False)
    db = Session()

    user = User(
        clerk_id="clerk_user_1",
        email="joy@example.com",
        username="joy",
        age_band="18+",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    def override_db():
        yield db

    def override_user():
        return user

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[current_user] = override_user
    client = TestClient(app)
    try:
        yield client, db, user
    finally:
        app.dependency_overrides.clear()
        db.close()
        engine.dispose()


def test_upload_png_logo_and_banner_mocked_storage(test_env):
    client, db, user = test_env
    png = make_png_bytes()
    with patch(
        "app.services.uploads.store_clean_image",
        side_effect=[
            "https://cdn.example.com/0123456789abcdef0123456789abcdef.png",
            "https://cdn.example.com/fedcba9876543210fedcba9876543210.png",
        ],
    ) as mock_store:
        r = client.post(
            "/api/profile/me/image?kind=logo",
            files={"file": ("logo.png", png, "image/png")},
        )
        assert r.status_code == 200, r.text
        assert r.json()["logo_url"] == "https://cdn.example.com/0123456789abcdef0123456789abcdef.png"
        assert mock_store.called

        r2 = client.post(
            "/api/profile/me/image?kind=banner",
            files={"file": ("banner.png", png, "image/png")},
        )
        assert r2.status_code == 200, r2.text
        assert r2.json()["banner_url"] == "https://cdn.example.com/fedcba9876543210fedcba9876543210.png"


def test_upload_rejects_empty_and_invalid_type(test_env):
    client, _, _ = test_env
    r_empty = client.post(
        "/api/profile/me/image?kind=logo",
        files={"file": ("empty.png", b"", "image/png")},
    )
    assert r_empty.status_code == 400
    assert "empty" in r_empty.json()["detail"].lower()

    r_bad = client.post(
        "/api/profile/me/image?kind=logo",
        files={"file": ("script.svg", b"<svg></svg>", "image/svg+xml")},
    )
    assert r_bad.status_code == 400
    assert "png, jpg, or webp" in r_bad.json()["detail"].lower()


def test_streak_helper_consecutive_days():
    today = date(2026, 12, 30)
    assert compute_streak_days(set(), today=today) == 0
    assert compute_streak_days({today}, today=today) == 1
    assert compute_streak_days({today, today - timedelta(days=1), today - timedelta(days=2)}, today=today) == 3
    assert compute_streak_days({today - timedelta(days=1), today - timedelta(days=2)}, today=today) == 2
    assert compute_streak_days({today - timedelta(days=3)}, today=today) == 0


def test_badges_real_earning_and_privacy(test_env):
    client, db, user = test_env

    # Public endpoint returns empty list when no public badges are earned
    r_pub = client.get("/api/profiles/joy/badges")
    assert r_pub.status_code == 200
    assert r_pub.json()["badges"] == []

    # Owner endpoint returns all 5 badges with full progress details
    r_me = client.get("/api/profile/me/badges")
    assert r_me.status_code == 200
    me_badges = {b["id"]: b for b in r_me.json()["badges"]}
    assert set(me_badges.keys()) == {
        "ship_it",
        "idea_garden",
        "crew_found",
        "build_streak",
        "club_unlocked",
    }
    assert all(not b["earned"] for b in me_badges.values())

    # Earn ship_it by adding a project
    db.add(
        Project(
            owner_id=user.id,
            name="Tiny Synth",
            slug="tiny-synth",
            short_description="A browser synthesizer for young makers",
            category="Coding",
            logo_url="/uploads/0123456789abcdef0123456789abcdef.png",
            website_url="https://example.com",
        )
    )
    # Earn crew_found by joining a PUBLIC club
    pub_club = Club(
        owner_id=user.id,
        name="Public Makers",
        slug="public-makers",
        description="A public club for indie makers",
        visibility="public",
        invite_code="pubcode123",
    )
    db.add(pub_club)
    db.flush()
    db.add(ClubMember(club_id=pub_club.id, user_id=user.id))

    # Earn club_unlocked (PRIVATE) via an invite-only club with 3 members
    inv_club = Club(
        owner_id=user.id,
        name="Secret Hardware",
        slug="secret-hardware",
        description="An invite-only hardware club",
        visibility="invite",
        invite_code="invcode123",
    )
    db.add(inv_club)
    db.flush()
    db.add(ClubMember(club_id=inv_club.id, user_id=user.id))
    for i in range(2):
        other = User(
            clerk_id=f"clerk_other_{i}",
            email=f"other{i}@example.com",
            username=f"other{i}",
            age_band="18+",
        )
        db.add(other)
        db.flush()
        db.add(ClubMember(club_id=inv_club.id, user_id=other.id))

    # Earn build_streak (PRIVATE) via 3 consecutive days of private blog posts
    now = datetime.now(timezone.utc)
    for d in range(3):
        ts = now - timedelta(days=d)
        db.add(
            BlogPost(
                author_id=user.id,
                title=f"Day {d} journal",
                slug=f"day-{d}",
                body="Building privately.",
                is_public=False,
                created_at=ts,
                updated_at=ts,
            )
        )
    db.commit()

    # Owner sees all earned badges including private ones
    me2 = {b["id"]: b for b in client.get("/api/profile/me/badges").json()["badges"]}
    assert me2["ship_it"]["earned"] is True
    assert me2["crew_found"]["earned"] is True
    assert me2["club_unlocked"]["earned"] is True
    assert me2["build_streak"]["earned"] is True
    assert me2["build_streak"]["value"] >= 3

    # Public endpoint sees ONLY earned public badges, NO raw values, NO private badges
    pub2 = client.get("/api/profiles/joy/badges").json()["badges"]
    pub_ids = {b["id"] for b in pub2}
    assert pub_ids == {"ship_it", "crew_found"}
    assert all("value" not in b for b in pub2)
    assert "build_streak" not in pub_ids
    assert "club_unlocked" not in pub_ids


def test_sticker_persistence_and_badge_gating(test_env):
    client, db, user = test_env

    # Always-available sticker succeeds
    r_ok = client.put(
        "/api/profile/me",
        json={"stickers": [{"id": "indie_100", "x": 20, "y": 30, "rot": -6}]},
    )
    assert r_ok.status_code == 200, r_ok.text
    assert r_ok.json()["stickers"] == [{"id": "indie_100", "x": 20.0, "y": 30.0, "rot": -6.0}]

    # Unearned badge sticker is rejected
    r_locked = client.put(
        "/api/profile/me",
        json={"stickers": [{"id": "idea_garden", "x": 50, "y": 50, "rot": 0}]},
    )
    assert r_locked.status_code == 400

    # Private badge sticker is rejected even if earned
    r_priv = client.put(
        "/api/profile/me",
        json={"stickers": [{"id": "build_streak", "x": 50, "y": 50, "rot": 0}]},
    )
    assert r_priv.status_code == 400

    # Even if a legacy DB row has private stickers, public profile strips them
    p = db.get(Profile, user.id)
    p.stickers = [
        {"id": "indie_100", "x": 10, "y": 10, "rot": 0},
        {"id": "build_streak", "x": 40, "y": 40, "rot": 0},
        {"id": "club_unlocked", "x": 60, "y": 60, "rot": 0},
    ]
    db.commit()
    pub_profile = client.get("/api/profiles/joy").json()
    assert [s["id"] for s in pub_profile["stickers"]] == ["indie_100"]
