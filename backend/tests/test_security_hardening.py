"""Security hardening tests: Pillow EXIF strip, quotas, ownership, admin images, privacy, reports, rate limits, signup cap."""

from datetime import datetime, timedelta, timezone
from io import BytesIO
from types import SimpleNamespace
from unittest.mock import patch

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core import storage, web
from app.core.config import settings
from app.core.db import Base, get_db
from app.main import app, redact_log_text
from app.models.blog import BlogPost
from app.models.club import Club, ClubMember, ClubPost
from app.models.profile import Profile
from app.models.project import Project
from app.models.upload import UploadedImage
from app.models.user import User
from app.routers.auth import current_user, require_clerk
from app.services.accounts import delete_account
from app.services.image_moderation import screen_image
from app.services.uploads import MAX_UPLOADS_PER_HOUR, cleanup_stale_orphans


def make_jpeg_with_exif(size=(2400, 1200)) -> bytes:
    img = Image.new("RGB", size, color=(255, 107, 91))
    exif = Image.Exif()
    exif[0x010F] = "SecretCameraMake"
    exif[0x0131] = "GPS-Leaky-Software"
    buf = BytesIO()
    img.save(buf, format="JPEG", exif=exif)
    return buf.getvalue()


def make_small_png() -> bytes:
    buf = BytesIO()
    Image.new("RGBA", (64, 64), (17, 122, 122, 255)).save(buf, format="PNG")
    return buf.getvalue()


@pytest.fixture()
def sec_env():
    web._hits.clear()
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, autoflush=False)
    db = Session()

    alice = User(
        clerk_id="clerk_alice",
        email="alice@example.com",
        username="alice",
        age_band="18+",
        role="member",
    )
    bob = User(
        clerk_id="clerk_bob",
        email="bob@example.com",
        username="bob",
        age_band="18+",
        role="member",
    )
    admin = User(
        clerk_id="clerk_admin",
        email="admin@example.com",
        username="mimi_admin",
        age_band="18+",
        role="admin",
    )
    db.add_all([alice, bob, admin])
    db.commit()
    for u in (alice, bob, admin):
        db.refresh(u)

    active_user = {"u": alice}

    def override_db():
        yield db

    def override_user():
        return active_user["u"]

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[current_user] = override_user
    client = TestClient(app)
    try:
        yield client, db, alice, bob, admin, active_user
    finally:
        app.dependency_overrides.clear()
        web._hits.clear()
        db.close()
        engine.dispose()


def test_pillow_strips_exif_and_downscales():
    raw = make_jpeg_with_exif((2400, 1200))
    assert b"SecretCameraMake" in raw
    clean, ext = storage.sanitize_image(raw)
    assert ext == "jpg"
    assert b"SecretCameraMake" not in clean
    with Image.open(BytesIO(clean)) as out:
        assert max(out.size) <= storage.MAX_DIMENSION
        assert len(out.getexif()) == 0


def test_pillow_rejects_corrupt_and_fake_header():
    with pytest.raises(HTTPException) as exc:
        storage.sanitize_image(b"\x89PNG\r\n\x1a\nnot_actually_a_png")
    assert exc.value.status_code == 400


def test_upload_quota_and_cross_user_ownership(sec_env):
    client, db, alice, bob, admin, active_user = sec_env
    png = make_small_png()

    # Alice uploads an image
    active_user["u"] = alice
    with patch("app.services.uploads.store_clean_image", return_value="/uploads/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.png"):
        r = client.post("/api/uploads", files={"file": ("logo.png", png, "image/png")})
    assert r.status_code == 200
    alice_url = r.json()["url"]

    # Bob tries to steal Alice's uploaded image for his project -> 403
    active_user["u"] = bob
    with patch("app.routers.projects.moderate"):
        r_steal = client.post(
            "/api/projects",
            json={
                "name": "Stolen Logo App",
                "short_description": "Attempting to attach someone else's image",
                "category": "Coding",
                "logo_url": alice_url,
                "website_url": "https://example.com",
            },
        )
    assert r_steal.status_code == 403

    # Hourly quota enforced via DB
    now = datetime.now(timezone.utc)
    for i in range(MAX_UPLOADS_PER_HOUR):
        db.add(
            UploadedImage(
                owner_id=bob.id,
                url=f"/uploads/{i:032x}.png",
                status="pending",
                created_at=now,
            )
        )
    db.commit()
    r_quota = client.post("/api/uploads", files={"file": ("logo.png", png, "image/png")})
    assert r_quota.status_code == 429


def test_orphan_cleanup_and_account_deletion_removes_uploads(sec_env):
    client, db, alice, bob, admin, active_user = sec_env
    old_ts = datetime.now(timezone.utc) - timedelta(hours=30)
    orphan = UploadedImage(
        owner_id=alice.id,
        url="/uploads/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.png",
        status="pending",
        created_at=old_ts,
    )
    db.add(orphan)
    db.commit()

    with patch("app.services.uploads.delete_image") as mock_del:
        cleaned = cleanup_stale_orphans(db)
    assert cleaned == 1
    mock_del.assert_called_once_with("/uploads/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.png")
    db.refresh(orphan)
    assert orphan.status == "removed"

    # Account deletion deletes user's uploaded images
    u_img = UploadedImage(
        owner_id=bob.id,
        url="/uploads/cccccccccccccccccccccccccccccccc.png",
        status="pending",
    )
    db.add(u_img)
    db.commit()
    with patch("app.services.accounts.delete_image") as mock_acc_del:
        delete_account(db, bob)
    mock_acc_del.assert_any_call("/uploads/cccccccccccccccccccccccccccccccc.png")


def test_image_moderation_block_and_fallback(sec_env):
    _, db, alice, _, _, _ = sec_env
    png = make_small_png()

    with patch.object(settings, "groq_api_key", "test-key"), patch.object(
        settings, "image_moderation_mode", "auto"
    ):
        with patch(
            "app.services.image_moderation._classify_image",
            return_value={"verdict": "block", "category": "personal_info"},
        ):
            with pytest.raises(HTTPException) as exc:
                screen_image(db, alice, png, "project_logo")
            assert exc.value.status_code == 400
            assert "personal contact details" in exc.value.detail.lower()

        with patch(
            "app.services.image_moderation._classify_image",
            side_effect=RuntimeError("Groq timeout"),
        ):
            note = screen_image(db, alice, png, "project_logo")
            assert note == "ai_unavailable"

    with patch.object(settings, "groq_api_key", "test-key"), patch.object(
        settings, "image_moderation_mode", "strict"
    ):
        with patch(
            "app.services.image_moderation._classify_image",
            side_effect=RuntimeError("Groq timeout"),
        ):
            with pytest.raises(HTTPException) as exc:
                screen_image(db, alice, png, "project_logo")
            assert exc.value.status_code == 503


def test_admin_images_review_and_storage_check(sec_env):
    client, db, alice, bob, admin, active_user = sec_env
    url = "/uploads/dddddddddddddddddddddddddddddddd.png"
    img = UploadedImage(owner_id=alice.id, url=url, status="pending", moderation_note="ai_passed")
    prof = Profile(user_id=alice.id, display_name="Alice", logo_url=url)
    db.add_all([img, prof])
    db.commit()
    db.refresh(img)

    # Non-admin blocked
    active_user["u"] = alice
    assert client.get("/api/admin/images").status_code == 403
    assert client.post("/api/admin/storage-check").status_code == 403

    # Admin lists, approves, and removes
    active_user["u"] = admin
    r_list = client.get("/api/admin/images?status=pending")
    assert r_list.status_code == 200
    items = r_list.json()
    assert len(items) == 1
    assert items[0]["owner"] == "alice"
    assert items[0]["used_in"][0]["kind"] == "profile_logo"

    r_app = client.post(f"/api/admin/images/{img.id}/approve")
    assert r_app.status_code == 200
    db.refresh(img)
    assert img.status == "approved"

    with patch("app.services.uploads.delete_image") as mock_del:
        r_rem = client.post(f"/api/admin/images/{img.id}/remove")
    assert r_rem.status_code == 200
    mock_del.assert_called_once_with(url)
    db.refresh(prof)
    assert prof.logo_url is None

    # Admin storage self-test works in local mode
    r_chk = client.post("/api/admin/storage-check")
    assert r_chk.status_code == 200
    assert r_chk.json()["ok"] is True


def test_private_content_cannot_be_reported_or_enumerated(sec_env):
    client, db, alice, bob, admin, active_user = sec_env

    # Alice creates a private blog post and an invite-only club
    priv_blog = BlogPost(
        author_id=alice.id,
        title="Secret Draft",
        slug="secret-draft",
        body="Private notes",
        is_public=False,
    )
    inv_club = Club(
        owner_id=alice.id,
        name="Secret Club",
        slug="secret-club",
        description="Invite only builders club",
        visibility="invite",
        invite_code="supersecretcode123456",
    )
    db.add_all([priv_blog, inv_club])
    db.flush()
    db.add(ClubMember(club_id=inv_club.id, user_id=alice.id))
    inv_post = ClubPost(club_id=inv_club.id, author_id=alice.id, body="Secret club message")
    db.add(inv_post)
    db.commit()

    # Bob (not a member) cannot report Alice's private blog, invite club, or invite club post
    active_user["u"] = bob
    assert client.post(
        "/api/reports",
        json={"content_type": "blog", "target": str(priv_blog.id), "reason": "other"},
    ).status_code == 404
    assert client.post(
        "/api/reports",
        json={"content_type": "club", "target": inv_club.slug, "reason": "other"},
    ).status_code == 404
    assert client.post(
        "/api/reports",
        json={"content_type": "post", "target": str(inv_post.id), "reason": "other"},
    ).status_code == 404

    # Bob gets 404 (not 403) on invite-only club join/leave/delete/post (no slug enumeration)
    assert client.post(f"/api/clubs/{inv_club.slug}/join").status_code == 404
    assert client.post(f"/api/clubs/{inv_club.slug}/leave").status_code == 404
    assert client.delete(f"/api/clubs/{inv_club.slug}").status_code == 404
    assert client.post(f"/api/clubs/{inv_club.slug}/posts", json={"body": "hello"}).status_code == 404

    # Crew Found badge does NOT count invite-only clubs
    r_pub = client.get("/api/profiles/alice/badges")
    assert r_pub.status_code == 200
    assert r_pub.json()["badges"] == []


def test_client_ip_headers_csp_and_log_redaction(sec_env):
    client, _, _, _, _, _ = sec_env

    # Spoofed leftmost X-Forwarded-For ignored in production; CF-Connecting-IP preferred
    req = SimpleNamespace(
        headers={
            "x-forwarded-for": "1.2.3.4, 198.51.100.22",
            "cf-connecting-ip": "203.0.113.9",
        },
        client=SimpleNamespace(host="10.0.0.1"),
    )
    with patch.object(settings, "production", True):
        assert web.client_ip(req) == "203.0.113.9"

    req_no_cf = SimpleNamespace(
        headers={"x-forwarded-for": "1.2.3.4, 198.51.100.22"},
        client=SimpleNamespace(host="10.0.0.1"),
    )
    with patch.object(settings, "production", True):
        assert web.client_ip(req_no_cf) == "198.51.100.22"

    # Security headers & CSP checks
    r = client.get("/api/auth/me")
    assert r.status_code == 200
    assert r.headers.get("cache-control") == "no-store"
    assert "camera=()" in r.headers.get("permissions-policy", "")
    csp = r.headers.get("content-security-policy", "")
    assert "fonts.googleapis.com" not in csp
    assert "fonts.gstatic.com" not in csp
    assert "form-action 'self'" in csp
    script_src = [d for d in csp.split("; ") if d.startswith("script-src")][0]
    assert "'unsafe-inline'" not in script_src

    # Oversized JSON body rejected with 413
    r_big = client.put(
        "/api/profile/me",
        content=b"{" + b"a" * (web.MAX_API_BODY_BYTES + 100) + b"}",
        headers={"Content-Type": "application/json"},
    )
    assert r_big.status_code == 413

    # Log redaction strips Clerk tokens and club invite codes
    line = 'GET /?__clerk_handshake=eyJhbGciOiJSUzI1NiJ9&foo=1 HTTP/1.1'
    assert "[REDACTED]" in redact_log_text(line)
    assert "eyJhbGciOiJSUzI1NiJ9" not in redact_log_text(line)
    inv_line = "GET /api/clubs/invite/secret999/join HTTP/1.1"
    assert "secret999" not in redact_log_text(inv_line)


def test_signup_limit_enforced_at_setup(sec_env):
    client, db, alice, bob, admin, _ = sec_env
    # Already 3 users in DB; set signup_limit = 3 -> 4th signup blocked with 403
    app.dependency_overrides[require_clerk] = lambda: "clerk_newcomer"
    with patch.object(settings, "signup_limit", 3):
        r = client.post(
            "/api/auth/setup",
            json={"username": "newcomer", "age_band": "18+", "accepted_rules": True},
        )
    assert r.status_code == 403
    assert "pilot" in r.json()["detail"].lower()


def test_cross_user_authorization_and_admin_isolation(sec_env, monkeypatch):
    """User B cannot read/modify User A's private trackers, private blogs, invite clubs, or admin routes."""
    client, db, alice, bob, admin, current = sec_env
    monkeypatch.setattr(settings, "moderation_fail_open", True)

    # Alice creates a private tracker + item, private blog, and invite-only club
    current["u"] = alice
    t_res = client.post("/api/trackers", json={"title": "Alice Secret Goals"})
    assert t_res.status_code == 201
    tracker_id = t_res.json()["id"]
    item_res = client.post(
        f"/api/trackers/{tracker_id}/items", json={"text": "Secret milestone"}
    )
    assert item_res.status_code == 201
    item_id = item_res.json()["items"][0]["id"]

    b_res = client.post(
        "/api/blog",
        json={
            "title": "Alice Private Draft",
            "body": "Private reflections for Alice only.",
            "is_public": False,
        },
    )
    assert b_res.status_code == 201
    post_id = b_res.json()["id"]
    post_slug = b_res.json()["slug"]

    c_res = client.post(
        "/api/clubs",
        json={
            "name": "Alice Secret Club",
            "description": "Invite-only workspace for Alice's crew.",
            "visibility": "invite",
        },
    )
    assert c_res.status_code == 201
    club_slug = c_res.json()["slug"]

    # Bob tries to access or mutate all of Alice's private resources
    current["u"] = bob
    assert client.get("/api/profiles/alice/trackers").json() == []
    assert client.put(f"/api/trackers/{tracker_id}", json={"title": "Hacked"}).status_code == 404
    assert client.delete(f"/api/trackers/{tracker_id}").status_code == 404
    assert client.put(f"/api/tracker-items/{item_id}", json={"done": True}).status_code == 404
    assert client.delete(f"/api/tracker-items/{item_id}").status_code == 404

    assert client.get("/api/profiles/alice/blog").json() == []
    assert client.get(f"/api/profiles/alice/blog/{post_slug}").status_code == 404
    assert client.get(f"/api/blog/mine/{post_id}").status_code == 404
    assert (
        client.put(
            f"/api/blog/{post_id}",
            json={"title": "Hacked", "body": "Overwritten body text.", "is_public": True},
        ).status_code
        == 404
    )
    assert client.delete(f"/api/blog/{post_id}").status_code == 404

    assert client.get(f"/api/clubs/{club_slug}").status_code == 404
    assert client.get(f"/api/clubs/{club_slug}/posts").status_code == 404
    assert client.post(f"/api/clubs/{club_slug}/join").status_code == 404
    assert client.delete(f"/api/clubs/{club_slug}").status_code == 404

    # Non-admin (Bob) cannot reach any admin routes
    assert client.get("/api/admin/reports").status_code == 403
    assert client.get("/api/admin/moderation-log").status_code == 403
    assert client.get("/api/admin/images").status_code == 403
    assert client.post("/api/admin/storage-check").status_code == 403


def test_legacy_private_sticker_allows_profile_save_and_rejected_uploads_count_quota(sec_env, monkeypatch):
    """Legacy private stickers on a profile don't block saving; rejected uploads count toward quota."""
    client, db, alice, bob, admin, current = sec_env
    monkeypatch.setattr(settings, "moderation_fail_open", True)
    from app.models.safety import ModerationLog

    # Seed a legacy private sticker on Alice's profile
    prof = Profile(
        user_id=alice.id,
        display_name="Alice",
        stickers=[
            {"id": "indie_100", "x": 20, "y": 20, "rot": 0},
            {"id": "build_streak", "x": 50, "y": 50, "rot": 5},
        ],
    )
    db.add(prof)
    db.commit()

    current["u"] = alice
    # GET /api/profile/me strips the legacy private sticker
    me = client.get("/api/profile/me").json()
    assert [s["id"] for s in me["stickers"]] == ["indie_100"]

    # Even if a stale client submits the legacy build_streak sticker back, save succeeds and strips it
    put = client.put(
        "/api/profile/me",
        json={
            "bio": "Updated bio",
            "stickers": [
                {"id": "indie_100", "x": 20, "y": 20, "rot": 0},
                {"id": "build_streak", "x": 50, "y": 50, "rot": 5},
            ],
        },
    )
    assert put.status_code == 200
    assert [s["id"] for s in put.json()["stickers"]] == ["indie_100"]

    # Submitting a NEW private sticker (club_unlocked) that wasn't on the profile is still rejected
    put2 = client.put(
        "/api/profile/me",
        json={"stickers": [{"id": "club_unlocked", "x": 30, "y": 30, "rot": 0}]},
    )
    assert put2.status_code == 400

    # Rejected image moderation attempts count toward hourly upload quota
    for _ in range(MAX_UPLOADS_PER_HOUR):
        db.add(
            ModerationLog(
                user_id=bob.id,
                content_type="image",
                verdict="block",
                category="violence",
                source="image_ai",
                excerpt="blocked",
            )
        )
    db.commit()
    current["u"] = bob
    res = client.post(
        "/api/uploads",
        files={"file": ("ok.png", make_small_png(), "image/png")},
    )
    assert res.status_code == 429
