from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.storage import MAX_BYTES, save_image
from app.models.profile import Profile
from app.models.user import User
from app.routers.auth import current_user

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


class ProfileIn(BaseModel):
    display_name: str | None = Field(None, max_length=50)
    bio: str | None = Field(None, max_length=500)
    accent: str | None = None
    categories: list[str] | None = Field(None, max_length=6)
    links: list[LinkIn] | None = Field(None, max_length=10)
    accomplishments: list[Short] | None = Field(None, max_length=20)
    certs: list[Short] | None = Field(None, max_length=20)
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
        )
        db.add(p)
        db.commit()
        db.refresh(p)
    return p


def profile_out(p: Profile, username: str) -> dict:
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
        "onboarded": p.onboarded,
    }


@router.get("/profile/me")
def my_profile(user: User = Depends(current_user), db: Session = Depends(get_db)):
    return profile_out(get_or_create(db, user), user.username)


@router.put("/profile/me")
def update_profile(
    data: ProfileIn, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    p = get_or_create(db, user)
    for key, value in data.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(p, key, value)
    db.commit()
    return profile_out(p, user.username)


@router.post("/profile/me/image")
async def upload_image(
    kind: Literal["banner", "logo"],
    file: UploadFile,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    data = await file.read(MAX_BYTES + 1)
    url = save_image(data)
    p = get_or_create(db, user)
    setattr(p, f"{kind}_url", url)
    db.commit()
    return profile_out(p, user.username)


@router.get("/profiles/{username}")
def public_profile(username: str, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.username == username))
    if not user:
        raise HTTPException(404, "No one here by that name")
    return profile_out(get_or_create(db, user), user.username)
