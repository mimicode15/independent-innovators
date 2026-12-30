import logging
import re
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, HTTPException, Query, Request, UploadFile
from pydantic import BaseModel, Field, field_validator, model_validator
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.security import clerk_id_from
from app.core.storage import MAX_BYTES, is_uploaded_url
from app.models.project import Project, ProjectInterest
from app.models.user import User
from app.routers.auth import current_user, find_member
from app.routers.profile import CATEGORIES, LinkIn
from app.services.moderation import changed_only, moderate
from app.services.uploads import cleanup_if_unused, ensure_owned_image, save_user_image

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["projects"])

LOOKING_FOR = {
    "Collaborators",
    "Beta testers",
    "Supporters",
    "Feedback",
    "Customers",
    "Readers",
}
MAX_PROJECTS_PER_USER = 10
RESERVED_SLUGS = {"new", "mine"}  # these would collide with page and API routes


def link_addresses(website, instagram, signup, others: list[str]) -> list[str]:
    return [u for u in (website, instagram, signup, *others) if u]


def cleanup_unused_logo(db: Session, url: str | None) -> None:
    cleanup_if_unused(db, url)


class ProjectIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    short_description: str = Field(min_length=10, max_length=280)
    category: str
    logo_url: str
    website_url: str | None = Field(None, max_length=300)
    instagram_url: str | None = Field(None, max_length=300)
    signup_url: str | None = Field(None, max_length=300)
    other_links: list[LinkIn] = Field(default_factory=list, max_length=6)
    looking_for: list[str] = Field(default_factory=list, max_length=6)

    @field_validator("website_url", "instagram_url", "signup_url")
    @classmethod
    def web_url(cls, v):
        if v is None:
            return None
        v = v.strip()
        if not v:
            return None
        if not v.startswith(("http://", "https://")):
            raise ValueError("Links must start with http:// or https://")
        return v

    @field_validator("instagram_url")
    @classmethod
    def is_instagram(cls, v):
        if v and (urlparse(v).hostname or "").lower() not in (
            "instagram.com",
            "www.instagram.com",
        ):
            raise ValueError("That does not look like an Instagram link")
        return v

    @field_validator("category")
    @classmethod
    def known_category(cls, v):
        if v not in CATEGORIES:
            raise ValueError("Unknown category")
        return v

    @field_validator("looking_for")
    @classmethod
    def known_looking_for(cls, v):
        if any(x not in LOOKING_FOR for x in v):
            raise ValueError("Unknown option")
        return v

    @field_validator("logo_url")
    @classmethod
    def uploaded_logo(cls, v):
        if not is_uploaded_url(v):
            raise ValueError("Please upload a logo image")
        return v

    @model_validator(mode="after")
    def needs_a_link(self):
        if not self.website_url and not self.instagram_url:
            raise ValueError("Add a website or an Instagram link")
        return self


def optional_user(request: Request, db: Session = Depends(get_db)) -> User | None:
    clerk_id = clerk_id_from(request)
    user = find_member(db, clerk_id) if clerk_id else None
    # Suspended accounts are treated as signed out.
    return user if user and user.status == "active" else None


def make_slug(db: Session, name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:50] or "project"
    slug, n = base, 2
    while slug in RESERVED_SLUGS or db.scalar(
        select(Project.id).where(Project.slug == slug)
    ):
        slug = f"{base}-{n}"
        n += 1
    return slug


def like_escape(q: str) -> str:
    return q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def interest_count(db: Session, project_id: int) -> int:
    return (
        db.scalar(
            select(func.count())
            .select_from(ProjectInterest)
            .where(ProjectInterest.project_id == project_id)
        )
        or 0
    )


def get_project(db: Session, slug: str) -> tuple[Project, User]:
    row = db.execute(
        select(Project, User)
        .join(User, User.id == Project.owner_id)
        .where(Project.slug == slug)
    ).first()
    if not row or row[1].status != "active":
        raise HTTPException(404, "Project not found")
    return row[0], row[1]


def card_out(p: Project, owner: str, count: int) -> dict:
    return {
        "slug": p.slug,
        "name": p.name,
        "logo_url": p.logo_url,
        "short_description": p.short_description,
        "category": p.category,
        "owner": owner,
        "looking_for": p.looking_for or [],
        "interest_count": count,
    }


@router.post("/uploads")
def upload(
    file: UploadFile,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    try:
        data = file.file.read(MAX_BYTES + 1)
    except Exception:
        logger.exception("Failed reading uploaded project image for user %s", user.id)
        raise HTTPException(400, "Could not read the uploaded file. Please try again.")
    row = save_user_image(db, user, data, "project_logo")
    return {"url": row.url}


@router.get("/projects")
def list_projects(
    q: str = Query("", max_length=100),
    category: str = Query("", max_length=40),
    limit: int = Query(12, ge=1, le=50),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    stmt = (
        select(Project, User.username)
        .join(User, User.id == Project.owner_id)
        .where(User.status == "active")
    )
    q = q.strip()
    if q:
        pattern = f"%{like_escape(q)}%"
        stmt = stmt.where(
            or_(
                Project.name.ilike(pattern, escape="\\"),
                Project.short_description.ilike(pattern, escape="\\"),
            )
        )
    if category:
        stmt = stmt.where(Project.category == category)
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    rows = db.execute(
        stmt.order_by(Project.created_at.desc()).limit(limit).offset(offset)
    ).all()
    ids = [r[0].id for r in rows]
    counts = (
        dict(
            db.execute(
                select(ProjectInterest.project_id, func.count())
                .where(ProjectInterest.project_id.in_(ids))
                .group_by(ProjectInterest.project_id)
            ).all()
        )
        if ids
        else {}
    )
    return {
        "total": total,
        "items": [card_out(p, u, counts.get(p.id, 0)) for p, u in rows],
    }


@router.get("/projects/mine")
def my_projects(user: User = Depends(current_user), db: Session = Depends(get_db)):
    projects = db.scalars(
        select(Project)
        .where(Project.owner_id == user.id)
        .order_by(Project.created_at.desc())
    ).all()
    return [card_out(p, user.username, interest_count(db, p.id)) for p in projects]


@router.get("/profiles/{username}/projects")
def public_projects(username: str, db: Session = Depends(get_db)):
    owner = db.scalar(select(User).where(User.username == username))
    if not owner or owner.status != "active":
        raise HTTPException(404, "No one here by that name")
    projects = db.scalars(
        select(Project)
        .where(Project.owner_id == owner.id)
        .order_by(Project.created_at.desc())
    ).all()
    return [card_out(p, owner.username, interest_count(db, p.id)) for p in projects]


@router.post("/projects", status_code=201)
def create_project(
    data: ProjectIn, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    owned = (
        db.scalar(
            select(func.count()).select_from(Project).where(Project.owner_id == user.id)
        )
        or 0
    )
    if owned >= MAX_PROJECTS_PER_USER:
        raise HTTPException(
            400, f"You can list up to {MAX_PROJECTS_PER_USER} projects for now"
        )
    ensure_owned_image(db, user, data.logo_url)
    moderate(
        db,
        user,
        "project",
        {
            "name": data.name,
            "description": data.short_description,
            "link labels": [l.label for l in data.other_links],
            "link addresses": link_addresses(
                data.website_url,
                data.instagram_url,
                data.signup_url,
                [l.url for l in data.other_links],
            ),
        },
    )
    p = Project(owner_id=user.id, slug=make_slug(db, data.name), **data.model_dump())
    db.add(p)
    db.commit()
    return {"slug": p.slug}


@router.get("/projects/{slug}")
def project_detail(
    slug: str,
    viewer: User | None = Depends(optional_user),
    db: Session = Depends(get_db),
):
    p, owner = get_project(db, slug)
    interested = bool(viewer and db.get(ProjectInterest, (p.id, viewer.id)))
    return {
        **card_out(p, owner.username, interest_count(db, p.id)),
        "website_url": p.website_url,
        "instagram_url": p.instagram_url,
        "signup_url": p.signup_url,
        "other_links": p.other_links or [],
        "created_at": p.created_at.isoformat(),
        "signed_in": viewer is not None,
        "is_owner": bool(viewer and viewer.id == p.owner_id),
        "interested": interested,
    }


@router.put("/projects/{slug}")
def update_project(
    slug: str,
    data: ProjectIn,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    p, _ = get_project(db, slug)
    if p.owner_id != user.id:
        raise HTTPException(403, "This is not your project")
    if data.logo_url != p.logo_url:
        ensure_owned_image(db, user, data.logo_url)
    moderate(
        db,
        user,
        "project",
        changed_only(
            {
                "name": data.name,
                "description": data.short_description,
                "link labels": [l.label for l in data.other_links],
                "link addresses": link_addresses(
                    data.website_url,
                    data.instagram_url,
                    data.signup_url,
                    [l.url for l in data.other_links],
                ),
            },
            {
                "name": p.name,
                "description": p.short_description,
                "link labels": [l["label"] for l in (p.other_links or [])],
                "link addresses": link_addresses(
                    p.website_url,
                    p.instagram_url,
                    p.signup_url,
                    [l["url"] for l in (p.other_links or [])],
                ),
            },
        ),
    )
    old_logo = p.logo_url
    for key, value in data.model_dump().items():
        setattr(p, key, value)
    db.commit()
    if old_logo and old_logo != p.logo_url:
        cleanup_unused_logo(db, old_logo)
    return {"slug": p.slug}


@router.delete("/projects/{slug}")
def delete_project(
    slug: str, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    p, _ = get_project(db, slug)
    if p.owner_id != user.id:
        raise HTTPException(403, "This is not your project")
    old_logo = p.logo_url
    db.delete(p)
    db.commit()
    cleanup_unused_logo(db, old_logo)
    return {"ok": True}


@router.post("/projects/{slug}/interest")
def add_interest(
    slug: str, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    p, _ = get_project(db, slug)
    if p.owner_id == user.id:
        raise HTTPException(400, "This is your own project")
    if not db.get(ProjectInterest, (p.id, user.id)):
        db.add(ProjectInterest(project_id=p.id, user_id=user.id))
        db.commit()
    return {"interested": True, "count": interest_count(db, p.id)}


@router.delete("/projects/{slug}/interest")
def remove_interest(
    slug: str, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    p, _ = get_project(db, slug)
    row = db.get(ProjectInterest, (p.id, user.id))
    if row:
        db.delete(row)
        db.commit()
    return {"interested": False, "count": interest_count(db, p.id)}


@router.get("/projects/{slug}/interested")
def who_is_interested(
    slug: str, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    p, _ = get_project(db, slug)
    if p.owner_id != user.id:
        raise HTTPException(403, "Only the project owner can see this")
    rows = db.execute(
        select(User.username, ProjectInterest.created_at)
        .join(User, User.id == ProjectInterest.user_id)
        .where(ProjectInterest.project_id == p.id)
        .order_by(ProjectInterest.created_at.desc())
    ).all()
    return [{"username": u, "at": t.isoformat()} for u, t in rows]
