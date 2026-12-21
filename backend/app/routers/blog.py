import re
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.blog import BlogPost
from app.models.user import User
from app.routers.auth import current_user
from app.routers.projects import optional_user
from app.services.moderation import changed_only, moderate

router = APIRouter(prefix="/api", tags=["blog"])

MAX_POSTS_PER_DAY = 10


class BlogIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str = Field(min_length=3, max_length=120)
    body: str = Field(min_length=10, max_length=10000)
    is_public: bool = False


def excerpt(text: str) -> str:
    return " ".join(re.sub(r"[#*_`>~\[\]]", "", text).split())[:160]


def make_slug(db: Session, user_id: int, title: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:60] or "post"
    slug, n = base, 2
    while db.scalar(
        select(BlogPost.id).where(BlogPost.author_id == user_id, BlogPost.slug == slug)
    ):
        slug = f"{base}-{n}"
        n += 1
    return slug


def own_post(db: Session, post_id: int, user: User) -> BlogPost:
    p = db.get(BlogPost, post_id)
    if not p or p.author_id != user.id or p.status != "visible":
        raise HTTPException(404, "Post not found")
    return p


def active_user(db: Session, username: str) -> User:
    u = db.scalar(select(User).where(User.username == username))
    if not u or u.status != "active":
        raise HTTPException(404, "No one here by that name")
    return u


@router.get("/blog/mine")
def my_posts(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(BlogPost)
        .where(BlogPost.author_id == user.id)
        .order_by(BlogPost.created_at.desc())
    ).all()
    return [
        {
            "id": p.id,
            "title": p.title,
            "slug": p.slug,
            "is_public": p.is_public,
            "removed": p.status != "visible",
            "created_at": p.created_at.isoformat(),
        }
        for p in rows
    ]


@router.get("/blog/mine/{post_id}")
def my_post(
    post_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    p = own_post(db, post_id, user)
    return {"id": p.id, "title": p.title, "body": p.body, "is_public": p.is_public}


@router.post("/blog", status_code=201)
def create_post(
    data: BlogIn, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    since = datetime.now(timezone.utc) - timedelta(days=1)
    recent = (
        db.scalar(
            select(func.count())
            .select_from(BlogPost)
            .where(BlogPost.author_id == user.id, BlogPost.created_at >= since)
        )
        or 0
    )
    if recent >= MAX_POSTS_PER_DAY:
        raise HTTPException(429, "You have written a lot today. Come back tomorrow!")
    moderate(db, user, "blog post", {"post title": data.title, "post": data.body})
    p = BlogPost(
        author_id=user.id,
        title=data.title,
        body=data.body,
        is_public=data.is_public,
        slug=make_slug(db, user.id, data.title),
    )
    db.add(p)
    db.commit()
    return {"id": p.id, "slug": p.slug}


@router.put("/blog/{post_id}")
def update_post(
    post_id: int,
    data: BlogIn,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    p = own_post(db, post_id, user)
    moderate(
        db,
        user,
        "blog post",
        changed_only(
            {"post title": data.title, "post": data.body},
            {"post title": p.title, "post": p.body},
        ),
    )
    p.title, p.body, p.is_public = data.title, data.body, data.is_public
    p.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"id": p.id, "slug": p.slug}


@router.delete("/blog/{post_id}")
def delete_post(
    post_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    p = own_post(db, post_id, user)
    db.delete(p)
    db.commit()
    return {"ok": True}


@router.get("/profiles/{username}/blog")
def public_posts(username: str, db: Session = Depends(get_db)):
    author = active_user(db, username)
    rows = db.scalars(
        select(BlogPost)
        .where(
            BlogPost.author_id == author.id,
            BlogPost.is_public.is_(True),
            BlogPost.status == "visible",
        )
        .order_by(BlogPost.created_at.desc())
        .limit(50)
    ).all()
    return [
        {
            "title": p.title,
            "slug": p.slug,
            "excerpt": excerpt(p.body),
            "created_at": p.created_at.isoformat(),
        }
        for p in rows
    ]


@router.get("/profiles/{username}/blog/{slug}")
def public_post(
    username: str,
    slug: str,
    viewer: User | None = Depends(optional_user),
    db: Session = Depends(get_db),
):
    author = active_user(db, username)
    p = db.scalar(
        select(BlogPost).where(
            BlogPost.author_id == author.id,
            BlogPost.slug == slug,
            BlogPost.is_public.is_(True),
            BlogPost.status == "visible",
        )
    )
    if not p:
        raise HTTPException(404, "Post not found")
    return {
        "id": p.id,
        "title": p.title,
        "body": p.body,
        "author": author.username,
        "created_at": p.created_at.isoformat(),
        "signed_in": viewer is not None,
        "mine": bool(viewer and viewer.id == author.id),
    }
