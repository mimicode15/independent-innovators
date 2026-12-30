"""Upload quota, ownership verification, orphan cleanup, and admin review helpers."""

from datetime import datetime, timedelta, timezone
import logging

from fastapi import HTTPException
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.storage import delete_image, is_uploaded_url, sanitize_image, store_clean_image
from app.models.profile import Profile
from app.models.project import Project
from app.models.safety import ModerationLog
from app.models.upload import UploadedImage
from app.models.user import User
from app.services.image_moderation import screen_image

logger = logging.getLogger(__name__)

MAX_UPLOADS_PER_HOUR = 10
MAX_UPLOADS_PER_DAY = 30
ORPHAN_MAX_AGE_HOURS = 24


def enforce_upload_quota(db: Session, user: User) -> None:
    now = datetime.now(timezone.utc)
    hour_ago = now - timedelta(hours=1)
    day_ago = now - timedelta(days=1)

    hourly_saved = (
        db.scalar(
            select(func.count())
            .select_from(UploadedImage)
            .where(UploadedImage.owner_id == user.id, UploadedImage.created_at >= hour_ago)
        )
        or 0
    )
    hourly_rejected = (
        db.scalar(
            select(func.count())
            .select_from(ModerationLog)
            .where(
                ModerationLog.user_id == user.id,
                ModerationLog.content_type == "image",
                ModerationLog.verdict == "block",
                ModerationLog.created_at >= hour_ago,
            )
        )
        or 0
    )
    hourly = hourly_saved + hourly_rejected
    if hourly >= MAX_UPLOADS_PER_HOUR:
        raise HTTPException(
            429,
            f"You can upload up to {MAX_UPLOADS_PER_HOUR} images per hour. Please wait a bit and try again.",
        )

    daily_saved = (
        db.scalar(
            select(func.count())
            .select_from(UploadedImage)
            .where(UploadedImage.owner_id == user.id, UploadedImage.created_at >= day_ago)
        )
        or 0
    )
    daily_rejected = (
        db.scalar(
            select(func.count())
            .select_from(ModerationLog)
            .where(
                ModerationLog.user_id == user.id,
                ModerationLog.content_type == "image",
                ModerationLog.verdict == "block",
                ModerationLog.created_at >= day_ago,
            )
        )
        or 0
    )
    daily = daily_saved + daily_rejected
    if daily >= MAX_UPLOADS_PER_DAY:
        raise HTTPException(
            429,
            f"You have reached the daily limit of {MAX_UPLOADS_PER_DAY} image uploads. Please try again tomorrow.",
        )


def is_url_in_use(db: Session, url: str) -> bool:
    if not url:
        return False
    in_project = db.scalar(select(Project.id).where(Project.logo_url == url).limit(1))
    if in_project is not None:
        return True
    in_profile = db.scalar(
        select(Profile.user_id)
        .where(or_(Profile.banner_url == url, Profile.logo_url == url))
        .limit(1)
    )
    return in_profile is not None


def cleanup_if_unused(db: Session, url: str | None) -> None:
    if not url or not is_uploaded_url(url):
        return
    if is_url_in_use(db, url):
        return
    delete_image(url)
    row = db.scalar(select(UploadedImage).where(UploadedImage.url == url))
    if row and row.status != "removed":
        row.status = "removed"
        db.commit()


def cleanup_stale_orphans(db: Session, limit: int = 20) -> int:
    """Opportunistically delete unattached uploads older than 24 hours."""
    cutoff = datetime.now(timezone.utc) - timedelta(hours=ORPHAN_MAX_AGE_HOURS)
    candidates = db.scalars(
        select(UploadedImage)
        .where(UploadedImage.status != "removed", UploadedImage.created_at < cutoff)
        .order_by(UploadedImage.created_at.asc())
        .limit(limit)
    ).all()
    cleaned = 0
    for row in candidates:
        if not is_url_in_use(db, row.url):
            delete_image(row.url)
            row.status = "removed"
            row.moderation_note = "orphan_cleanup"
            cleaned += 1
    if cleaned:
        db.commit()
    return cleaned


def save_user_image(db: Session, user: User, data: bytes, purpose: str) -> UploadedImage:
    """Full upload pipeline: quota -> Pillow sanitize -> vision screen -> store -> track."""
    enforce_upload_quota(db, user)
    clean_bytes, ext = sanitize_image(data)
    note = screen_image(db, user, clean_bytes, purpose)
    url = store_clean_image(clean_bytes, ext)
    if len(url) > 300:
        delete_image(url)
        logger.error("Generated image URL exceeds 300 chars (len=%d)", len(url))
        raise HTTPException(502, "Image storage URL is too long to save.")
    row = UploadedImage(
        owner_id=user.id,
        url=url,
        status="pending",
        moderation_note=note,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    try:
        cleanup_stale_orphans(db, limit=10)
    except Exception:
        db.rollback()
        logger.warning("Orphan upload cleanup skipped due to error", exc_info=True)
    return row


def ensure_owned_image(db: Session, user: User, url: str) -> None:
    """Ensure the user is allowed to attach this uploaded image URL."""
    if not is_uploaded_url(url):
        raise HTTPException(400, "Please upload a logo image")
    row = db.scalar(select(UploadedImage).where(UploadedImage.url == url))
    if row is not None:
        if row.owner_id != user.id:
            raise HTTPException(403, "You can only use images that you uploaded.")
        if row.status == "removed":
            raise HTTPException(400, "That image is no longer available. Please upload a new one.")
        return

    # Legacy image uploaded before uploaded_images existed: allow only if already
    # attached to one of THIS user's own projects or profile.
    own_project = db.scalar(
        select(Project.id)
        .where(Project.owner_id == user.id, Project.logo_url == url)
        .limit(1)
    )
    own_profile = db.scalar(
        select(Profile.user_id)
        .where(
            Profile.user_id == user.id,
            or_(Profile.logo_url == url, Profile.banner_url == url),
        )
        .limit(1)
    )
    if own_project is None and own_profile is None:
        raise HTTPException(403, "You can only use images that you uploaded.")


def where_used(db: Session, url: str) -> list[dict]:
    uses: list[dict] = []
    profiles = db.execute(
        select(Profile, User.username)
        .join(User, User.id == Profile.user_id)
        .where(or_(Profile.logo_url == url, Profile.banner_url == url))
    ).all()
    for p, username in profiles:
        if p.logo_url == url:
            uses.append({"kind": "profile_logo", "target": username, "label": f"@{username} icon"})
        if p.banner_url == url:
            uses.append({"kind": "profile_banner", "target": username, "label": f"@{username} banner"})
    projects = db.scalars(select(Project).where(Project.logo_url == url)).all()
    for proj in projects:
        uses.append({"kind": "project_logo", "target": proj.slug, "label": f"Project: {proj.name}"})
    return uses


def admin_remove_image(db: Session, row: UploadedImage) -> None:
    """Detach an image from any profile/project and delete it from storage."""
    url = row.url
    for p in db.scalars(
        select(Profile).where(or_(Profile.logo_url == url, Profile.banner_url == url))
    ).all():
        if p.logo_url == url:
            p.logo_url = None
        if p.banner_url == url:
            p.banner_url = None
    for proj in db.scalars(select(Project).where(Project.logo_url == url)).all():
        proj.logo_url = ""
    row.status = "removed"
    row.moderation_note = "admin_removed"
    db.commit()
    delete_image(url)
