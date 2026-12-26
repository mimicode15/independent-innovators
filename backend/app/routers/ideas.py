from datetime import datetime, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.idea import Idea, IdeaComment, IdeaVote
from app.models.user import User
from app.routers.auth import current_user
from app.routers.profile import CATEGORIES
from app.routers.projects import optional_user
from app.services.moderation import moderate

router = APIRouter(prefix="/api", tags=["ideas"])

MAX_IDEAS_PER_DAY = 5
MAX_COMMENTS_PER_DAY = 30


class IdeaIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str = Field(min_length=5, max_length=100)
    body: str = Field(min_length=20, max_length=2000)
    tags: list[str] = Field(default_factory=list, max_length=3)

    @field_validator("tags")
    @classmethod
    def known_tags(cls, v):
        if any(t not in CATEGORIES for t in v):
            raise ValueError("Unknown tag")
        return list(dict.fromkeys(v))


class CommentIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    body: str = Field(min_length=2, max_length=1000)


def day_ago() -> datetime:
    return datetime.now(timezone.utc) - timedelta(days=1)


def get_idea(db: Session, idea_id: int) -> tuple[Idea, User]:
    row = db.execute(
        select(Idea, User)
        .join(User, User.id == Idea.author_id)
        .where(Idea.id == idea_id)
    ).first()
    if not row or row[0].status != "published" or row[1].status != "active":
        raise HTTPException(404, "Idea not found")
    return row[0], row[1]


def vote_count(db: Session, idea_id: int) -> int:
    return (
        db.scalar(
            select(func.count())
            .select_from(IdeaVote)
            .where(IdeaVote.idea_id == idea_id)
        )
        or 0
    )


def comment_count(db: Session, idea_id: int) -> int:
    return (
        db.scalar(
            select(func.count())
            .select_from(IdeaComment)
            .where(IdeaComment.idea_id == idea_id, IdeaComment.status == "published")
        )
        or 0
    )


def idea_card(i: Idea, author: str, votes: int, comments: int, voted: bool) -> dict:
    return {
        "id": i.id,
        "title": i.title,
        "body": i.body,
        "tags": i.tags or [],
        "author": author,
        "votes": votes,
        "comments": comments,
        "voted": voted,
        "created_at": i.created_at.isoformat(),
    }


def comment_out(c: IdeaComment, author: str, viewer: User | None, idea: Idea) -> dict:
    return {
        "id": c.id,
        "body": c.body,
        "author": author,
        "created_at": c.created_at.isoformat(),
        "mine": bool(viewer and viewer.id == c.author_id),
        "can_delete": bool(viewer and viewer.id in (c.author_id, idea.author_id)),
    }


@router.get("/ideas")
def list_ideas(
    sort: Literal["new", "top"] = "new",
    tag: str = Query("", max_length=40),
    limit: int = Query(10, ge=1, le=50),
    offset: int = Query(0, ge=0),
    viewer: User | None = Depends(optional_user),
    db: Session = Depends(get_db),
):
    filters = [Idea.status == "published", User.status == "active"]
    if tag:
        filters.append(Idea.tags.contains([tag]))

    votes = (
        select(IdeaVote.idea_id, func.count().label("n"))
        .group_by(IdeaVote.idea_id)
        .subquery()
    )
    comments = (
        select(IdeaComment.idea_id, func.count().label("n"))
        .where(IdeaComment.status == "published")
        .group_by(IdeaComment.idea_id)
        .subquery()
    )
    vote_col = func.coalesce(votes.c.n, 0)
    comment_col = func.coalesce(comments.c.n, 0)

    stmt = (
        select(Idea, User.username, vote_col, comment_col)
        .join(User, User.id == Idea.author_id)
        .outerjoin(votes, votes.c.idea_id == Idea.id)
        .outerjoin(comments, comments.c.idea_id == Idea.id)
        .where(*filters)
    )
    order = (
        [vote_col.desc(), Idea.created_at.desc()]
        if sort == "top"
        else [Idea.created_at.desc()]
    )
    rows = db.execute(stmt.order_by(*order).limit(limit).offset(offset)).all()

    total = (
        db.scalar(
            select(func.count())
            .select_from(Idea)
            .join(User, User.id == Idea.author_id)
            .where(*filters)
        )
        or 0
    )
    ids = [r[0].id for r in rows]
    voted = (
        set(
            db.scalars(
                select(IdeaVote.idea_id).where(
                    IdeaVote.user_id == viewer.id, IdeaVote.idea_id.in_(ids)
                )
            ).all()
        )
        if viewer and ids
        else set()
    )
    return {
        "total": total,
        "items": [idea_card(i, u, v, c, i.id in voted) for i, u, v, c in rows],
    }


@router.get("/profiles/{username}/ideas")
def public_user_ideas(
    username: str,
    viewer: User | None = Depends(optional_user),
    db: Session = Depends(get_db),
):
    author = db.scalar(select(User).where(User.username == username))
    if not author or author.status != "active":
        raise HTTPException(404, "No one here by that name")

    votes = (
        select(IdeaVote.idea_id, func.count().label("n"))
        .group_by(IdeaVote.idea_id)
        .subquery()
    )
    comments = (
        select(IdeaComment.idea_id, func.count().label("n"))
        .where(IdeaComment.status == "published")
        .group_by(IdeaComment.idea_id)
        .subquery()
    )
    vote_col = func.coalesce(votes.c.n, 0)
    comment_col = func.coalesce(comments.c.n, 0)

    rows = db.execute(
        select(Idea, vote_col, comment_col)
        .outerjoin(votes, votes.c.idea_id == Idea.id)
        .outerjoin(comments, comments.c.idea_id == Idea.id)
        .where(Idea.author_id == author.id, Idea.status == "published")
        .order_by(Idea.created_at.desc())
        .limit(50)
    ).all()

    ids = [r[0].id for r in rows]
    voted = (
        set(
            db.scalars(
                select(IdeaVote.idea_id).where(
                    IdeaVote.user_id == viewer.id, IdeaVote.idea_id.in_(ids)
                )
            ).all()
        )
        if viewer and ids
        else set()
    )
    return [idea_card(i, author.username, v, c, i.id in voted) for i, v, c in rows]


@router.post("/ideas", status_code=201)
def create_idea(
    data: IdeaIn, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    recent = (
        db.scalar(
            select(func.count())
            .select_from(Idea)
            .where(Idea.author_id == user.id, Idea.created_at >= day_ago())
        )
        or 0
    )
    if recent >= MAX_IDEAS_PER_DAY:
        raise HTTPException(
            429, "You have planted a lot of ideas today. Come back tomorrow!"
        )
    moderate(db, user, "idea", {"title": data.title, "idea": data.body})
    idea = Idea(author_id=user.id, title=data.title, body=data.body, tags=data.tags)
    db.add(idea)
    db.commit()
    return {"id": idea.id}


@router.get("/ideas/{idea_id}")
def idea_detail(
    idea_id: int,
    viewer: User | None = Depends(optional_user),
    db: Session = Depends(get_db),
):
    idea, author = get_idea(db, idea_id)
    voted = bool(viewer and db.get(IdeaVote, (idea.id, viewer.id)))
    rows = db.execute(
        select(IdeaComment, User.username)
        .join(User, User.id == IdeaComment.author_id)
        .where(
            IdeaComment.idea_id == idea.id,
            IdeaComment.status == "published",
            User.status == "active",
        )
        .order_by(IdeaComment.created_at.asc())
    ).all()
    return {
        **idea_card(idea, author.username, vote_count(db, idea.id), len(rows), voted),
        "signed_in": viewer is not None,
        "is_author": bool(viewer and viewer.id == idea.author_id),
        "thread": [comment_out(c, u, viewer, idea) for c, u in rows],
    }


@router.delete("/ideas/{idea_id}")
def delete_idea(
    idea_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    idea, _ = get_idea(db, idea_id)
    if idea.author_id != user.id:
        raise HTTPException(403, "This is not your idea")
    db.delete(idea)
    db.commit()
    return {"ok": True}


@router.post("/ideas/{idea_id}/vote")
def add_vote(
    idea_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    idea, _ = get_idea(db, idea_id)
    if idea.author_id == user.id:
        raise HTTPException(400, "You cannot upvote your own idea")
    if not db.get(IdeaVote, (idea.id, user.id)):
        db.add(IdeaVote(idea_id=idea.id, user_id=user.id))
        db.commit()
    return {"voted": True, "votes": vote_count(db, idea.id)}


@router.delete("/ideas/{idea_id}/vote")
def remove_vote(
    idea_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    idea, _ = get_idea(db, idea_id)
    row = db.get(IdeaVote, (idea.id, user.id))
    if row:
        db.delete(row)
        db.commit()
    return {"voted": False, "votes": vote_count(db, idea.id)}


@router.post("/ideas/{idea_id}/comments", status_code=201)
def add_comment(
    idea_id: int,
    data: CommentIn,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    idea, _ = get_idea(db, idea_id)
    recent = (
        db.scalar(
            select(func.count())
            .select_from(IdeaComment)
            .where(
                IdeaComment.author_id == user.id, IdeaComment.created_at >= day_ago()
            )
        )
        or 0
    )
    if recent >= MAX_COMMENTS_PER_DAY:
        raise HTTPException(
            429, "You have posted a lot of comments today. Please try again tomorrow."
        )
    moderate(db, user, "comment", {"comment": data.body})
    c = IdeaComment(idea_id=idea.id, author_id=user.id, body=data.body)
    db.add(c)
    db.commit()
    return comment_out(c, user.username, user, idea)


@router.delete("/comments/{comment_id}")
def delete_comment(
    comment_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    c = db.get(IdeaComment, comment_id)
    if not c or c.status != "published":
        raise HTTPException(404, "Comment not found")
    idea = db.get(Idea, c.idea_id)
    if user.id not in (c.author_id, idea.author_id):
        raise HTTPException(403, "You cannot delete this comment")
    db.delete(c)
    db.commit()
    return {"ok": True}
