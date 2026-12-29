from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.storage import delete_image
from app.models.blog import BlogPost
from app.models.club import Club, ClubPost
from app.models.idea import Idea, IdeaComment
from app.models.profile import Profile
from app.models.project import Project
from app.models.tracker import Tracker
from app.models.user import User


def _num(target: str) -> int | None:
    return (
        int(target)
        if target.isascii() and target.isdecimal() and len(target) < 10
        else None
    )


def _find(db: Session, content_type: str, target: str):
    if content_type == "profile":
        return db.scalar(select(User).where(User.username == target))
    if content_type == "project":
        return db.scalar(select(Project).where(Project.slug == target))
    if content_type == "club":
        return db.scalar(select(Club).where(Club.slug == target))
    n = _num(target)
    model = {"idea": Idea, "comment": IdeaComment, "post": ClubPost, "blog": BlogPost}[
        content_type
    ]
    return db.get(model, n) if n is not None else None


def owner_of(db: Session, content_type: str, target: str) -> User | None:
    obj = _find(db, content_type, target)
    if obj is None or isinstance(obj, User):
        return obj
    return db.get(User, getattr(obj, "owner_id", None) or obj.author_id)


def preview(db: Session, content_type: str, target: str) -> str:
    obj = _find(db, content_type, target)
    if obj is None:
        return ""
    if content_type == "profile":
        p = db.get(Profile, obj.id)
        parts = [p.display_name, p.bio, *(p.accomplishments or [])] if p else []
    elif content_type in ("idea", "blog"):
        parts = [obj.title, obj.body]
    elif content_type == "comment":
        idea = db.get(Idea, obj.idea_id)
        parts = [f"On idea '{idea.title}'" if idea else "", obj.body]
    elif content_type == "post":
        club = db.get(Club, obj.club_id)
        parts = [f"In club '{club.name}'" if club else "", obj.body]
    elif content_type == "club":
        parts = [obj.name, obj.description]
    else:
        parts = [obj.name, obj.short_description]
    return " | ".join(x for x in parts if x)[:400]


def remove_content(db: Session, content_type: str, target: str) -> None:
    obj = _find(db, content_type, target)
    if obj is None:
        return
    if content_type == "profile":
        p = db.get(Profile, obj.id)
        if p:
            old_banner, old_logo = p.banner_url, p.logo_url
            p.display_name = obj.username
            p.bio = p.banner_url = p.logo_url = None
            p.links, p.accomplishments, p.certs = [], [], []
            delete_image(old_banner)
            delete_image(old_logo)
        for t in db.scalars(select(Tracker).where(Tracker.owner_id == obj.id)).all():
            t.show_on_profile = False
    elif content_type == "project":
        old_logo = obj.logo_url
        db.delete(obj)
        delete_image(old_logo)
    else:
        obj.status = "removed"
