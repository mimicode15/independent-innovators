from datetime import datetime, timezone

from sqlalchemy import JSON, DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True)
    owner_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(80))
    slug: Mapped[str] = mapped_column(String(60), unique=True, index=True)
    short_description: Mapped[str] = mapped_column(String(280))
    category: Mapped[str] = mapped_column(String(40), index=True)
    logo_url: Mapped[str] = mapped_column(String(300))
    website_url: Mapped[str | None] = mapped_column(String(300), default=None)
    instagram_url: Mapped[str | None] = mapped_column(String(300), default=None)
    signup_url: Mapped[str | None] = mapped_column(String(300), default=None)
    other_links: Mapped[list] = mapped_column(JSON, default=list)
    looking_for: Mapped[list] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


class ProjectInterest(Base):
    __tablename__ = "project_interests"

    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True
    )
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
