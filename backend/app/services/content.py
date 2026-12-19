from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.idea import Idea, IdeaComment
from app.models.profile import Profile
from app.models.project import Project
from app.models.user import User


def _num(target: str) -> int | None:
    return (
        int(target)
        if target.isascii() and target.isdecimal() and len(target) < 10
        else None
    )


def _project(db: Session, slug: str) -> Project | None:
    return db.scalar(select(Project).where(Project.slug == slug))


def _idea(db: Session, target: str) -> Idea | None:
    n = _num(target)
    return db.get(Idea, n) if n is not None else None


def _comment(db: Session, target: str) -> IdeaComment | None:
    n = _num(target)
    return db.get(IdeaComment, n) if n is not None else None


def owner_of(db: Session, content_type: str, target: str) -> User | None:
    if content_type == "profile":
        return db.scalar(select(User).where(User.username == target))
    if content_type == "idea":
        idea = _idea(db, target)
        return db.get(User, idea.author_id) if idea else None
    if content_type == "comment":
        c = _comment(db, target)
        return db.get(User, c.author_id) if c else None
    project = _project(db, target)
    return db.get(User, project.owner_id) if project else None


def preview(db: Session, content_type: str, target: str) -> str:
    if content_type == "profile":
        user = owner_of(db, "profile", target)
        p = db.get(Profile, user.id) if user else None
        parts = [p.display_name, p.bio, *(p.accomplishments or [])] if p else []
    elif content_type == "idea":
        idea = _idea(db, target)
        parts = [idea.title, idea.body] if idea else []
    elif content_type == "comment":
        c = _comment(db, target)
        idea = db.get(Idea, c.idea_id) if c else None
        parts = [f"On idea '{idea.title}'" if idea else "", c.body] if c else []
    else:
        project = _project(db, target)
        parts = [project.name, project.short_description] if project else []
    return " | ".join(x for x in parts if x)[:400]


def remove_content(db: Session, content_type: str, target: str) -> None:
    if content_type == "profile":
        user = owner_of(db, "profile", target)
        p = db.get(Profile, user.id) if user else None
        if p:
            p.display_name = user.username
            p.bio = None
            p.banner_url = None
            p.logo_url = None
            p.links, p.accomplishments, p.certs = [], [], []
    elif content_type == "idea":
        idea = _idea(db, target)
        if idea:
            idea.status = "removed"
    elif content_type == "comment":
        c = _comment(db, target)
        if c:
            c.status = "removed"
    else:
        project = _project(db, target)
        if project:
            db.delete(project)
