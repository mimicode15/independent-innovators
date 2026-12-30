from sqlalchemy import JSON, Boolean, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base


class Profile(Base):
    __tablename__ = "profiles"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    display_name: Mapped[str | None] = mapped_column(String(50), default=None)
    bio: Mapped[str | None] = mapped_column(Text, default=None)
    banner_url: Mapped[str | None] = mapped_column(String(300), default=None)
    logo_url: Mapped[str | None] = mapped_column(String(300), default=None)
    accent: Mapped[str] = mapped_column(String(20), default="coral")
    categories: Mapped[list] = mapped_column(JSON, default=list)
    links: Mapped[list] = mapped_column(JSON, default=list)
    accomplishments: Mapped[list] = mapped_column(JSON, default=list)
    certs: Mapped[list] = mapped_column(JSON, default=list)
    stickers: Mapped[list] = mapped_column(JSON, default=list)
    onboarded: Mapped[bool] = mapped_column(Boolean, default=False)
