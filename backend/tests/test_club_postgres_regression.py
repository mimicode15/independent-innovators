import secrets
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core import web
from app.core.db import Base, get_db
from app.main import app
from app.models.club import Club
from app.models.profile import Profile
from app.models.user import User
from app.routers.auth import current_user
from app.routers.projects import optional_user


@pytest.fixture()
def club_env():
    web._hits.clear()
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, autoflush=False)
    db = Session()

    teen = User(
        clerk_id="clerk_teen_club",
        email="teen@example.com",
        username="clubteen",
        age_band="16-17",
        status="active",
    )
    adult = User(
        clerk_id="clerk_adult_club",
        email="adult@example.com",
        username="clubadult",
        age_band="18+",
        status="active",
    )
    db.add_all([teen, adult])
    db.commit()
    db.add_all([Profile(user_id=teen.id), Profile(user_id=adult.id)])
    db.commit()

    active = {"user": teen}

    def override_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[current_user] = lambda: active["user"]
    app.dependency_overrides[optional_user] = lambda: active["user"]

    client = TestClient(app, raise_server_exceptions=False)
    try:
        yield client, db, teen, adult, active
    finally:
        app.dependency_overrides.clear()
        db.close()
        engine.dispose()


def test_club_invite_code_column_fits_token_urlsafe_16():
    """Regression test for HTTP 500 on Postgres: token_urlsafe(16) is 22 chars."""
    col = Club.__table__.c.invite_code
    token = secrets.token_urlsafe(16)
    assert col.type.length is not None
    assert col.type.length >= len(token)
    assert col.type.length >= 64


def test_create_public_and_invite_clubs_both_age_bands(club_env):
    """Both 16-17 and 18+ members can create public and invite-only clubs,
    and generated invite codes fit within the declared column width."""
    client, db, teen, adult, active = club_env

    with patch("app.routers.clubs.moderate", return_value=None):
        for member, prefix in ((teen, "Teen"), (adult, "Adult")):
            active["user"] = member
            for vis in ("public", "invite"):
                r = client.post(
                    "/api/clubs",
                    json={
                        "name": f"{prefix} {vis} builders",
                        "description": f"A {vis} club for {prefix.lower()} makers to collaborate.",
                        "visibility": vis,
                    },
                )
                assert r.status_code == 201, r.text
                slug = r.json()["slug"]
                club = db.query(Club).filter(Club.slug == slug).one()
                assert len(club.invite_code) <= Club.__table__.c.invite_code.type.length
                detail = client.get(f"/api/clubs/{slug}")
                assert detail.status_code == 200
                if vis == "invite":
                    assert detail.json()["invite_code"] == club.invite_code
                else:
                    assert detail.json()["invite_code"] is None


def test_unhandled_exception_returns_json_detail(club_env):
    """Unexpected server errors should return a clean JSON detail, not bare text."""
    client, _, teen, _, active = club_env
    active["user"] = teen

    with patch("app.routers.clubs.moderate", side_effect=RuntimeError("boom")):
        r = client.post(
            "/api/clubs",
            json={
                "name": "Crash Test Club",
                "description": "Testing the unhandled exception JSON response.",
                "visibility": "public",
            },
        )
    assert r.status_code == 500
    assert r.headers.get("content-type", "").startswith("application/json")
    assert "detail" in r.json()
