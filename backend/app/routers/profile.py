import logging
import math
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.storage import MAX_BYTES
from app.models.profile import Profile
from app.models.user import User
from app.routers.auth import current_user
from app.services.badges import (
    ALWAYS_AVAILABLE_STICKERS,
    PRESET_STICKER_IDS,
    PRIVATE_BADGE_IDS,
    compute_badges,
    compute_public_badges,
    earned_public_badge_ids,
    filter_public_stickers,
)
from app.services.moderation import changed_only, moderate
from app.services.uploads import cleanup_if_unused, save_user_image

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["profile"])

ACCENTS = {"coral", "teal", "sunny", "mint", "berry", "ink"}
CATEGORIES = {
    "Blog or magazine",
    "Coding",
    "Online business",
    "Art and design",
    "Nonprofit",
    "Writing",
    "Video and music",
    "Other",
}

Short = Annotated[str, Field(max_length=200)]


class LinkIn(BaseModel):
    label: str = Field(max_length=40)
    url: str = Field(max_length=300)

    @field_validator("url")
    @classmethod
    def must_be_web_url(cls, v: str) -> str:
        if not v.startswith(("http://", "https://")):
            raise ValueError("Links must start with http:// or https://")
        return v


class StickerIn(BaseModel):
    id: str = Field(max_length=40)
    x: float
    y: float
    rot: float = 0.0

    @field_validator("id")
    @classmethod
    def known_sticker(cls, v: str) -> str:
        if v not in PRESET_STICKER_IDS:
            raise ValueError("Unknown sticker")
        return v

    @field_validator("x", "y")
    @classmethod
    def clamp_xy(cls, v: float) -> float:
        val = float(v)
        if not math.isfinite(val):
            raise ValueError("Sticker position must be a finite number")
        return round(max(0.0, min(100.0, val)), 2)

    @field_validator("rot")
    @classmethod
    def clamp_rot(cls, v: float) -> float:
        val = float(v)
        if not math.isfinite(val):
            raise ValueError("Sticker rotation must be a finite number")
        return round(max(-45.0, min(45.0, val)), 1)


class ProfileIn(BaseModel):
    display_name: str | None = Field(None, max_length=50)
    bio: str | None = Field(None, max_length=500)
    accent: str | None = None
    categories: list[str] | None = Field(None, max_length=6)
    links: list[LinkIn] | None = Field(None, max_length=10)
    accomplishments: list[Short] | None = Field(None, max_length=20)
    certs: list[Short] | None = Field(None, max_length=20)
    stickers: list[StickerIn] | None = Field(None, max_length=8)
    onboarded: bool | None = None

    @field_validator("accent")
    @classmethod
    def known_accent(cls, v):
        if v is not None and v not in ACCENTS:
            raise ValueError("Unknown color palette")
        return v

    @field_validator("categories")
    @classmethod
    def known_categories(cls, v):
        if v is not None and any(c not in CATEGORIES for c in v):
            raise ValueError("Unknown category")
        return v


def get_or_create(db: Session, user: User) -> Profile:
    p = db.get(Profile, user.id)
    if not p:
        p = Profile(
            user_id=user.id,
            display_name=user.username,
            categories=[],
            links=[],
            accomplishments=[],
            certs=[],
            stickers=[],
        )
        db.add(p)
        db.commit()
        db.refresh(p)
    return p


def profile_out(p: Profile, username: str, *, public: bool = False) -> dict:
    stickers = filter_public_stickers(p.stickers)
    return {
        "username": username,
        "display_name": p.display_name or username,
        "bio": p.bio or "",
        "banner_url": p.banner_url,
        "logo_url": p.logo_url,
        "accent": p.accent,
        "categories": p.categories or [],
        "links": p.links or [],
        "accomplishments": p.accomplishments or [],
        "certs": p.certs or [],
        "stickers": stickers,
        "onboarded": p.onboarded,
    }


@router.get("/profile/me")
def my_profile(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return profile_out(get_or_create(db, user), user.username, public=False)


@router.get("/profile/me/badges")
def my_badges(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return {"username": user.username, "badges": compute_badges(db, user.id)}


@router.put("/profile/me")
def update_profile(
    data: ProfileIn, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    p = get_or_create(db, user)
    changes = data.model_dump(exclude_unset=True)
    if changes.get("stickers") is not None:
        allowed = ALWAYS_AVAILABLE_STICKERS | earned_public_badge_ids(db, user.id)
        existing_private = {
            st.get("id")
            for st in (p.stickers or [])
            if isinstance(st, dict) and st.get("id") in PRIVATE_BADGE_IDS
        }
        cleaned_stickers = []
        for st in changes["stickers"]:
            if st["id"] in PRIVATE_BADGE_IDS:
                if st["id"] in existing_private:
                    # Gracefully drop legacy private stickers already stored before privacy hardening.
                    continue
                raise HTTPException(
                    400,
                    "Private badges stay on your dashboard and cannot be placed on your public banner.",
                )
            if st["id"] not in allowed:
                raise HTTPException(
                    400, f"Earn the {st['id']} badge before placing that sticker."
                )
            cleaned_stickers.append(st)
        changes["stickers"] = cleaned_stickers
    new_text = {
        "display name": changes.get("display_name"),
        "bio": changes.get("bio"),
        "accomplishments": changes.get("accomplishments"),
        "certifications": changes.get("certs"),
        "link labels": [l["label"] for l in changes["links"]]
        if changes.get("links") is not None
        else None,
        "link addresses": [l["url"] for l in changes["links"]]
        if changes.get("links") is not None
        else None,
    }
    old_text = {
        "display name": p.display_name,
        "bio": p.bio,
        "accomplishments": p.accomplishments,
        "certifications": p.certs,
        "link labels": [l["label"] for l in (p.links or [])],
        "link addresses": [l["url"] for l in (p.links or [])],
    }
    moderate(db, user, "profile", changed_only(new_text, old_text))
    for key, value in changes.items():
        if value is not None:
            setattr(p, key, value)
    db.commit()
    return profile_out(p, user.username, public=False)


@router.post("/profile/me/image")
def upload_image(
    kind: Literal["banner", "logo"],
    file: UploadFile,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    try:
        data = file.file.read(MAX_BYTES + 1)
    except Exception:
        logger.exception("Failed reading uploaded %s file for user %s", kind, user.id)
        raise HTTPException(400, "Could not read the uploaded file. Please try again.")

    row = save_user_image(db, user, data, f"profile_{kind}")
    url = row.url

    try:
        p = get_or_create(db, user)
        old_url = getattr(p, f"{kind}_url")
        setattr(p, f"{kind}_url", url)
        db.commit()
    except HTTPException:
        raise
    except Exception:
        db.rollback()
        logger.exception("Database error saving %s image for user %s", kind, user.id)
        raise HTTPException(
            502, "Image uploaded, but saving it to your profile failed. Please try again."
        )

    if old_url and old_url != url:
        cleanup_if_unused(db, old_url)
    return profile_out(p, user.username, public=False)


@router.get("/profiles/{username}")
def public_profile(username: str, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.username == username))
    if not user or user.status != "active":
        raise HTTPException(404, "No one here by that name")
    return profile_out(get_or_create(db, user), user.username, public=True)


@router.get("/profiles/{username}/badges")
def public_badges(username: str, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.username == username))
    if not user or user.status != "active":
        raise HTTPException(404, "No one here by that name")
    return {"username": user.username, "badges": compute_public_badges(db, user.id)}
