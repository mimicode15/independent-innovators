from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.blog import BlogPost
from app.models.club import Club, ClubMember, ClubPost
from app.models.idea import Idea, IdeaComment
from app.models.profile import Profile
from app.models.project import Project
from app.models.tracker import Tracker
from app.models.user import User
from app.services.uploads import cleanup_if_unused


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


def reportable_owner(
    db: Session, viewer: User, content_type: str, target: str
) -> User | None:
    """Return content owner ONLY if the content is visible to this viewer and active.

    Prevents reporting or enumerating private/draft blogs, invite-only clubs/posts
    the viewer does not belong to, removed content, or suspended accounts.
    """
    obj = _find(db, content_type, target)
    if obj is None:
        return None
    if content_type == "profile":
        return obj if obj.status == "active" else None

    owner = db.get(User, getattr(obj, "owner_id", None) or obj.author_id)
    if not owner or owner.status != "active":
        return None

    if content_type == "project":
        return owner
    if content_type == "idea":
        return owner if obj.status == "published" else None
    if content_type == "comment":
        idea = db.get(Idea, obj.idea_id)
        if obj.status != "published" or not idea or idea.status != "published":
            return None
        return owner
    if content_type == "blog":
        if not obj.is_public or obj.status != "visible":
            return None
        return owner
    if content_type == "club":
        if obj.status != "published":
            return None
        if obj.visibility == "invite" and not db.get(ClubMember, (obj.id, viewer.id)):
            return None
        return owner
    if content_type == "post":
        club = db.get(Club, obj.club_id)
        if obj.status != "published" or not club or club.status != "published":
            return None
        if club.visibility == "invite" and not db.get(ClubMember, (club.id, viewer.id)):
            return None
        return owner
    return None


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
            p.links, p.accomplishments, p.certs, p.stickers = [], [], [], []
            db.flush()
            cleanup_if_unused(db, old_banner)
            cleanup_if_unused(db, old_logo)
        for t in db.scalars(select(Tracker).where(Tracker.owner_id == obj.id)).all():
            t.show_on_profile = False
    elif content_type == "project":
        old_logo = obj.logo_url
        db.delete(obj)
        db.flush()
        cleanup_if_unused(db, old_logo)
    else:
        obj.status = "removed"
