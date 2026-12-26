"""Removing an account and everything that belongs to it."""

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.storage import delete_image
from app.models.club import Club, ClubMember
from app.models.profile import Profile
from app.models.project import Project
from app.models.safety import ModerationLog
from app.models.user import User


def hand_over_clubs(db: Session, user: User) -> None:
    """Keep other members' clubs alive: give each to the longest-standing member.

    The new owner must be in the same age group, so invite-only rules still hold.
    A club with no suitable member is deleted along with the account.
    """
    for club in db.scalars(select(Club).where(Club.owner_id == user.id)).all():
        heir = db.scalar(
            select(User.id)
            .join(ClubMember, ClubMember.user_id == User.id)
            .where(
                ClubMember.club_id == club.id,
                User.id != user.id,
                User.status == "active",
                User.age_band == user.age_band,
            )
            .order_by(ClubMember.joined_at)
            .limit(1)
        )
        if heir:
            club.owner_id = heir


def delete_account(db: Session, user: User) -> None:
    profile = db.get(Profile, user.id)
    images = [profile.banner_url, profile.logo_url] if profile else []
    images += db.scalars(
        select(Project.logo_url).where(Project.owner_id == user.id)
    ).all()
    hand_over_clubs(db, user)
    db.execute(
        update(ModerationLog)
        .where(ModerationLog.user_id == user.id)
        .values(excerpt="[account deleted]")
    )
    db.flush()
    db.delete(user)  # the database cascades to everything else they own
    db.commit()
    for url in images:
        # Skip a file that someone else's page also points to.
        in_use = url and db.scalar(
            select(Project.id).where(Project.logo_url == url).limit(1)
        )
        if url and not in_use:
            delete_image(url)
