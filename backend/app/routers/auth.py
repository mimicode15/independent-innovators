"""Sign-in is handled by Clerk. This links a Clerk user to a local member."""

from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.db import get_db
from app.core.security import clerk_id_from
from app.models.blog import BlogPost
from app.models.club import Club, ClubMember, ClubPost
from app.models.idea import Idea, IdeaComment
from app.models.profile import Profile
from app.models.project import Project
from app.models.tracker import Tracker, TrackerItem
from app.models.user import User
from app.services import clerk
from app.services.accounts import delete_account
from app.services.moderation import moderate

router = APIRouter(prefix="/api/auth", tags=["auth"])


class SetupIn(BaseModel):
    username: str = Field(pattern=r"^[a-zA-Z0-9_]{3,30}$")
    age_band: Literal["16-17", "18+"]
    accepted_rules: Literal[True]


def user_out(u: User) -> dict:
    return {
        "id": u.id,
        "email": u.email,
        "username": u.username,
        "age_band": u.age_band,
        "role": u.role,
    }


def require_clerk(request: Request) -> str:
    clerk_id = clerk_id_from(request)
    if not clerk_id:
        raise HTTPException(401, "Not signed in")
    return clerk_id


def find_member(db: Session, clerk_id: str) -> User | None:
    return db.scalar(select(User).where(User.clerk_id == clerk_id))


def check_active(user: User) -> User:
    if user.status != "active":
        raise HTTPException(403, "This account is suspended")
    return user


def current_user(
    clerk_id: str = Depends(require_clerk), db: Session = Depends(get_db)
) -> User:
    user = find_member(db, clerk_id)
    if not user:
        raise HTTPException(403, "Finish setting up your account")
    return check_active(user)


@router.post("/session")
def session(clerk_id: str = Depends(require_clerk), db: Session = Depends(get_db)):
    """Called after sign-in. Connects an older account that has the same email."""
    user = find_member(db, clerk_id)
    if not user:
        email = clerk.verified_email(clerk_id)
        user = db.scalar(select(User).where(User.email == email))
        if not user:
            return {"needs_setup": True}
        if user.clerk_id:
            raise HTTPException(403, "This email cannot be used. Contact the admin.")
        user.clerk_id = clerk_id
        db.commit()
    return {"needs_setup": False, "user": user_out(check_active(user))}


@router.post("/setup", status_code=201)
def setup(
    data: SetupIn,
    clerk_id: str = Depends(require_clerk),
    db: Session = Depends(get_db),
):
    if find_member(db, clerk_id):
        raise HTTPException(409, "Your account is already set up")
    if settings.signup_limit > 0:
        member_count = db.scalar(select(func.count()).select_from(User)) or 0
        if member_count >= settings.signup_limit:
            raise HTTPException(
                403,
                "Independent Innovators is currently open to a small first group of pilot members and all spots are taken for now. Please check back soon!",
            )
    email = clerk.verified_email(clerk_id)
    if db.scalar(select(User.id).where(User.email == email)):
        raise HTTPException(409, "That email already has an account")
    if db.scalar(
        select(User.id).where(func.lower(User.username) == data.username.lower())
    ):
        raise HTTPException(409, "That username is already taken")
    moderate(db, None, "username", {"username": data.username})
    user = User(
        clerk_id=clerk_id,
        email=email,
        username=data.username,
        age_band=data.age_band,
    )
    db.add(user)
    db.commit()
    return user_out(user)


@router.get("/me")
def me(user: User = Depends(current_user)):
    return user_out(user)


@router.get("/export")
def export_me(user: User = Depends(current_user), db: Session = Depends(get_db)):
    profile = db.get(Profile, user.id)
    projects = db.scalars(select(Project).where(Project.owner_id == user.id)).all()
    ideas = db.scalars(select(Idea).where(Idea.author_id == user.id)).all()
    comments = db.scalars(
        select(IdeaComment).where(IdeaComment.author_id == user.id)
    ).all()
    clubs = db.scalars(
        select(Club)
        .join(ClubMember, ClubMember.club_id == Club.id)
        .where(ClubMember.user_id == user.id)
    ).all()
    club_posts = db.scalars(select(ClubPost).where(ClubPost.author_id == user.id)).all()
    blog_posts = db.scalars(select(BlogPost).where(BlogPost.author_id == user.id)).all()
    trackers = db.scalars(select(Tracker).where(Tracker.owner_id == user.id)).all()
    tracker_ids = [t.id for t in trackers]
    items_by_tracker: dict[int, list[dict]] = {}
    if tracker_ids:
        for item in db.scalars(
            select(TrackerItem).where(TrackerItem.tracker_id.in_(tracker_ids))
        ).all():
            items_by_tracker.setdefault(item.tracker_id, []).append(
                {
                    "text": item.text,
                    "done": item.done,
                    "created_at": item.created_at.isoformat(),
                }
            )
    return {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "account": {
            **user_out(user),
            "created_at": user.created_at.isoformat(),
        },
        "profile": (
            {
                "display_name": profile.display_name,
                "bio": profile.bio,
                "banner_url": profile.banner_url,
                "logo_url": profile.logo_url,
                "accent": profile.accent,
                "categories": profile.categories or [],
                "links": profile.links or [],
                "accomplishments": profile.accomplishments or [],
                "certs": profile.certs or [],
                "stickers": profile.stickers or [],
            }
            if profile
            else None
        ),
        "projects": [
            {
                "slug": p.slug,
                "name": p.name,
                "short_description": p.short_description,
                "category": p.category,
                "logo_url": p.logo_url,
                "website_url": p.website_url,
                "instagram_url": p.instagram_url,
                "signup_url": p.signup_url,
                "other_links": p.other_links or [],
                "looking_for": p.looking_for or [],
                "created_at": p.created_at.isoformat(),
            }
            for p in projects
        ],
        "ideas": [
            {
                "id": i.id,
                "title": i.title,
                "body": i.body,
                "tags": i.tags or [],
                "status": i.status,
                "created_at": i.created_at.isoformat(),
            }
            for i in ideas
        ],
        "idea_comments": [
            {
                "id": c.id,
                "idea_id": c.idea_id,
                "body": c.body,
                "status": c.status,
                "created_at": c.created_at.isoformat(),
            }
            for c in comments
        ],
        "clubs": [
            {
                "slug": c.slug,
                "name": c.name,
                "description": c.description,
                "visibility": c.visibility,
                "created_at": c.created_at.isoformat(),
            }
            for c in clubs
        ],
        "club_posts": [
            {
                "id": p.id,
                "club_id": p.club_id,
                "parent_id": p.parent_id,
                "body": p.body,
                "status": p.status,
                "created_at": p.created_at.isoformat(),
            }
            for p in club_posts
        ],
        "blog_posts": [
            {
                "slug": b.slug,
                "title": b.title,
                "body": b.body,
                "is_public": b.is_public,
                "status": b.status,
                "created_at": b.created_at.isoformat(),
                "updated_at": b.updated_at.isoformat(),
            }
            for b in blog_posts
        ],
        "trackers": [
            {
                "title": t.title,
                "show_on_profile": t.show_on_profile,
                "created_at": t.created_at.isoformat(),
                "items": items_by_tracker.get(t.id, []),
            }
            for t in trackers
        ],
    }


@router.delete("/me")
def delete_me(user: User = Depends(current_user), db: Session = Depends(get_db)):
    clerk.delete_user(user.clerk_id)
    delete_account(db, user)
    return {"ok": True}
