import re
import secrets
from datetime import datetime, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.club import Club, ClubMember, ClubPost
from app.models.user import User
from app.routers.auth import current_user
from app.routers.projects import like_escape, optional_user
from app.services.moderation import moderate

router = APIRouter(prefix="/api", tags=["clubs"])

MAX_OWNED = 3
MAX_POSTS_PER_DAY = 40
MIN_MEMBERS = 3
RESERVED_SLUGS = {"new", "mine", "invite"}  # these would collide with routes


class ClubIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    name: str = Field(min_length=3, max_length=60)
    description: str = Field(min_length=10, max_length=300)
    visibility: Literal["public", "invite"]


class PostIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    body: str = Field(min_length=2, max_length=1500)
    parent_id: int | None = None


def counts_for(db: Session, ids: list[int]) -> dict:
    if not ids:
        return {}
    rows = db.execute(
        select(ClubMember.club_id, func.count())
        .select_from(ClubMember)
        .join(User, User.id == ClubMember.user_id)
        .where(ClubMember.club_id.in_(ids), User.status == "active")
        .group_by(ClubMember.club_id)
    ).all()
    return dict(rows)


def card(c: Club, count: int) -> dict:
    return {
        "slug": c.slug,
        "name": c.name,
        "description": c.description,
        "visibility": c.visibility,
        "member_count": count,
    }


def get_club(db: Session, slug: str) -> tuple[Club, User]:
    row = db.execute(
        select(Club, User).join(User, User.id == Club.owner_id).where(Club.slug == slug)
    ).first()
    if not row or row[0].status != "published" or row[1].status != "active":
        raise HTTPException(404, "Club not found")
    return row[0], row[1]


def visible_membership(
    db: Session, club: Club, viewer: User | None
) -> ClubMember | None:
    m = db.get(ClubMember, (club.id, viewer.id)) if viewer else None
    if club.visibility == "invite" and not m:
        raise HTTPException(404, "Club not found")
    return m


def make_slug(db: Session, name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:50] or "club"
    slug, n = base, 2
    while slug in RESERVED_SLUGS or db.scalar(select(Club.id).where(Club.slug == slug)):
        slug = f"{base}-{n}"
        n += 1
    return slug


def post_out(p: ClubPost, author: str, viewer: User | None, club: Club) -> dict:
    return {
        "id": p.id,
        "body": p.body,
        "author": author,
        "created_at": p.created_at.isoformat(),
        "mine": bool(viewer and viewer.id == p.author_id),
        "can_delete": bool(viewer and viewer.id in (p.author_id, club.owner_id)),
    }


@router.get("/clubs")
def list_clubs(
    q: str = Query("", max_length=100),
    limit: int = Query(24, ge=1, le=50),
    db: Session = Depends(get_db),
):
    stmt = (
        select(Club)
        .join(User, User.id == Club.owner_id)
        .where(
            Club.status == "published",
            Club.visibility == "public",
            User.status == "active",
        )
    )
    q = q.strip()
    if q:
        pat = f"%{like_escape(q)}%"
        stmt = stmt.where(
            or_(
                Club.name.ilike(pat, escape="\\"),
                Club.description.ilike(pat, escape="\\"),
            )
        )
    clubs = db.scalars(stmt.order_by(Club.created_at.desc()).limit(limit)).all()
    counts = counts_for(db, [c.id for c in clubs])
    return [card(c, counts.get(c.id, 0)) for c in clubs]


@router.get("/clubs/mine")
def my_clubs(user: User = Depends(current_user), db: Session = Depends(get_db)):
    clubs = db.scalars(
        select(Club)
        .join(ClubMember, ClubMember.club_id == Club.id)
        .join(User, User.id == Club.owner_id)
        .where(
            ClubMember.user_id == user.id,
            Club.status == "published",
            User.status == "active",
        )
        .order_by(Club.created_at.desc())
    ).all()
    counts = counts_for(db, [c.id for c in clubs])
    return [card(c, counts.get(c.id, 0)) for c in clubs]


@router.post("/clubs", status_code=201)
def create_club(
    data: ClubIn, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    owned = (
        db.scalar(
            select(func.count())
            .select_from(Club)
            .where(Club.owner_id == user.id, Club.status == "published")
        )
        or 0
    )
    if owned >= MAX_OWNED:
        raise HTTPException(400, f"You can run up to {MAX_OWNED} clubs for now")
    moderate(
        db, user, "club", {"club name": data.name, "club description": data.description}
    )
    club = Club(
        owner_id=user.id,
        name=data.name,
        description=data.description,
        visibility=data.visibility,
        slug=make_slug(db, data.name),
        invite_code=secrets.token_urlsafe(16),
    )
    db.add(club)
    db.flush()
    db.add(ClubMember(club_id=club.id, user_id=user.id))
    db.commit()
    return {"slug": club.slug}


@router.get("/clubs/invite/{code}")
def invite_preview(code: str, db: Session = Depends(get_db)):
    club = db.scalar(
        select(Club).where(Club.invite_code == code, Club.visibility == "invite")
    )
    if not club:
        raise HTTPException(404, "This invite link is not valid")
    get_club(db, club.slug)
    return card(club, counts_for(db, [club.id]).get(club.id, 0))


@router.post("/clubs/invite/{code}/join")
def invite_join(
    code: str, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    club = db.scalar(
        select(Club).where(Club.invite_code == code, Club.visibility == "invite")
    )
    if not club:
        raise HTTPException(404, "This invite link is not valid")
    _, owner = get_club(db, club.slug)
    if user.age_band != owner.age_band:
        raise HTTPException(
            403,
            "Invite-only clubs are for members in the same age group as the person who made them",
        )
    if not db.get(ClubMember, (club.id, user.id)):
        db.add(ClubMember(club_id=club.id, user_id=user.id))
        db.commit()
    return {"slug": club.slug}


@router.get("/clubs/{slug}")
def club_detail(
    slug: str,
    viewer: User | None = Depends(optional_user),
    db: Session = Depends(get_db),
):
    club, owner = get_club(db, slug)
    member = visible_membership(db, club, viewer)
    count = counts_for(db, [club.id]).get(club.id, 0)
    is_owner = bool(viewer and viewer.id == club.owner_id)
    return {
        **card(club, count),
        "owner": owner.username,
        "signed_in": viewer is not None,
        "is_member": member is not None,
        "is_owner": is_owner,
        "min_members": MIN_MEMBERS,
        "can_post": member is not None and count >= MIN_MEMBERS,
        "invite_code": club.invite_code
        if is_owner and club.visibility == "invite"
        else None,
    }


@router.delete("/clubs/{slug}")
def delete_club(
    slug: str, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    club, _ = get_club(db, slug)
    visible_membership(db, club, user)
    if club.owner_id != user.id:
        raise HTTPException(403, "This is not your club")
    db.delete(club)
    db.commit()
    return {"ok": True}


@router.post("/clubs/{slug}/join")
def join_club(
    slug: str, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    club, _ = get_club(db, slug)
    if club.visibility != "public":
        # Do not leak invite-only club existence to non-members.
        visible_membership(db, club, user)
        return {"ok": True}
    if not db.get(ClubMember, (club.id, user.id)):
        db.add(ClubMember(club_id=club.id, user_id=user.id))
        db.commit()
    return {"ok": True}


@router.post("/clubs/{slug}/leave")
def leave_club(
    slug: str, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    club, _ = get_club(db, slug)
    visible_membership(db, club, user)
    if club.owner_id == user.id:
        raise HTTPException(400, "Owners cannot leave. Delete the club instead.")
    row = db.get(ClubMember, (club.id, user.id))
    if row:
        db.delete(row)
        db.commit()
    return {"ok": True}


@router.get("/clubs/{slug}/posts")
def list_posts(
    slug: str,
    limit: int = Query(30, ge=1, le=50),
    viewer: User | None = Depends(optional_user),
    db: Session = Depends(get_db),
):
    club, _ = get_club(db, slug)
    visible_membership(db, club, viewer)
    base = [
        ClubPost.club_id == club.id,
        ClubPost.status == "published",
        User.status == "active",
    ]
    tops = db.execute(
        select(ClubPost, User.username)
        .join(User, User.id == ClubPost.author_id)
        .where(*base, ClubPost.parent_id.is_(None))
        .order_by(ClubPost.created_at.desc())
        .limit(limit)
    ).all()
    ids = [p.id for p, _ in tops]
    replies = (
        db.execute(
            select(ClubPost, User.username)
            .join(User, User.id == ClubPost.author_id)
            .where(*base, ClubPost.parent_id.in_(ids))
            .order_by(ClubPost.created_at.asc())
        ).all()
        if ids
        else []
    )
    by_parent: dict[int, list] = {}
    for r, u in replies:
        by_parent.setdefault(r.parent_id, []).append(post_out(r, u, viewer, club))
    return [
        {**post_out(p, u, viewer, club), "replies": by_parent.get(p.id, [])}
        for p, u in tops
    ]


@router.post("/clubs/{slug}/posts", status_code=201)
def create_post(
    slug: str,
    data: PostIn,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    club, _ = get_club(db, slug)
    member = visible_membership(db, club, user)
    if not member:
        raise HTTPException(403, "Join this club to post")
    if counts_for(db, [club.id]).get(club.id, 0) < MIN_MEMBERS:
        raise HTTPException(
            403, f"Posting opens when this club has {MIN_MEMBERS} members"
        )
    since = datetime.now(timezone.utc) - timedelta(days=1)
    recent = (
        db.scalar(
            select(func.count())
            .select_from(ClubPost)
            .where(ClubPost.author_id == user.id, ClubPost.created_at >= since)
        )
        or 0
    )
    if recent >= MAX_POSTS_PER_DAY:
        raise HTTPException(
            429, "You have posted a lot today. Please try again tomorrow."
        )
    if data.parent_id is not None:
        parent = db.get(ClubPost, data.parent_id)
        if (
            not parent
            or parent.club_id != club.id
            or parent.parent_id is not None
            or parent.status != "published"
        ):
            raise HTTPException(400, "You can only reply to a post in this club")
    moderate(db, user, "club post", {"post": data.body})
    post = ClubPost(
        club_id=club.id, author_id=user.id, parent_id=data.parent_id, body=data.body
    )
    db.add(post)
    db.commit()
    return post_out(post, user.username, user, club)


@router.delete("/club-posts/{post_id}")
def delete_post(
    post_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    post = db.get(ClubPost, post_id)
    club = db.get(Club, post.club_id) if post else None
    if not post or post.status != "published" or not club or club.status != "published":
        raise HTTPException(404, "Post not found")
    visible_membership(db, club, user)
    if user.id not in (post.author_id, club.owner_id):
        raise HTTPException(403, "You cannot delete this post")
    db.delete(post)
    db.commit()
    return {"ok": True}
