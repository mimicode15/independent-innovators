from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.profile import Profile
from app.models.project import Project
from app.models.user import User


def _project(db: Session, slug: str) -> Project | None:
    return db.scalar(select(Project).where(Project.slug == slug))


def owner_of(db: Session, content_type: str, target: str) -> User | None:
    if content_type == "profile":
        return db.scalar(select(User).where(User.username == target))
    project = _project(db, target)
    return db.get(User, project.owner_id) if project else None


def preview(db: Session, content_type: str, target: str) -> str:
    if content_type == "profile":
        user = owner_of(db, "profile", target)
        p = db.get(Profile, user.id) if user else None
        parts = [p.display_name, p.bio, *(p.accomplishments or [])] if p else []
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
    else:
        project = _project(db, target)
        if project:
            db.delete(project)
