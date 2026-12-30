"""Real achievement badge computation from database records (no fake counts)."""

from datetime import date, datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.blog import BlogPost
from app.models.club import Club, ClubMember, ClubPost
from app.models.idea import Idea, IdeaVote
from app.models.project import Project
from app.models.tracker import Tracker, TrackerItem

BADGE_IDS = (
    "ship_it",
    "idea_garden",
    "crew_found",
    "build_streak",
    "club_unlocked",
)

ALWAYS_AVAILABLE_STICKERS = frozenset({"indie_100", "spark_star", "wrench_gear"})
PRESET_STICKER_IDS = frozenset(BADGE_IDS) | ALWAYS_AVAILABLE_STICKERS


def _utc_day(dt: datetime | None) -> date | None:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.date()
    return dt.astimezone(timezone.utc).date()


def compute_streak_days(dates: set[date], today: date | None = None) -> int:
    """Count consecutive UTC days of real activity ending today or yesterday."""
    if not dates:
        return 0
    ref = today or datetime.now(timezone.utc).date()
    if ref in dates:
        cursor = ref
    elif (ref - timedelta(days=1)) in dates:
        cursor = ref - timedelta(days=1)
    else:
        return 0
    streak = 0
    while cursor in dates:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


def compute_badges(db: Session, user_id: int) -> list[dict]:
    # 1. ship_it: at least 1 public project
    project_count = (
        db.scalar(
            select(func.count()).select_from(Project).where(Project.owner_id == user_id)
        )
        or 0
    )
    ship_it = project_count >= 1

    # 2. idea_garden: any published idea by user with >= 10 votes
    top_votes = (
        db.scalar(
            select(func.count(IdeaVote.user_id))
            .join(Idea, Idea.id == IdeaVote.idea_id)
            .where(Idea.author_id == user_id, Idea.status == "published")
            .group_by(Idea.id)
            .order_by(func.count(IdeaVote.user_id).desc())
            .limit(1)
        )
        or 0
    )
    idea_garden = top_votes >= 10

    # 3. crew_found: belongs to at least 1 published club
    club_count = (
        db.scalar(
            select(func.count())
            .select_from(ClubMember)
            .join(Club, Club.id == ClubMember.club_id)
            .where(ClubMember.user_id == user_id, Club.status == "published")
        )
        or 0
    )
    crew_found = club_count >= 1

    # 4. club_unlocked: belongs to an invite-only published club with >= 3 members
    invite_club_ids = db.scalars(
        select(Club.id)
        .join(ClubMember, ClubMember.club_id == Club.id)
        .where(
            ClubMember.user_id == user_id,
            Club.visibility == "invite",
            Club.status == "published",
        )
    ).all()
    club_unlocked = False
    if invite_club_ids:
        max_members = (
            db.scalar(
                select(func.count(ClubMember.user_id))
                .where(ClubMember.club_id.in_(invite_club_ids))
                .group_by(ClubMember.club_id)
                .order_by(func.count(ClubMember.user_id).desc())
                .limit(1)
            )
            or 0
        )
        club_unlocked = max_members >= 3

    # 5. build_streak: real dated activity across projects, blogs, trackers, ideas, club posts
    activity_dates: set[date] = set()
    for dt in db.scalars(select(Project.created_at).where(Project.owner_id == user_id)):
        d = _utc_day(dt)
        if d:
            activity_dates.add(d)
    for created, updated in db.execute(
        select(BlogPost.created_at, BlogPost.updated_at).where(
            BlogPost.author_id == user_id
        )
    ):
        for dt in (created, updated):
            d = _utc_day(dt)
            if d:
                activity_dates.add(d)
    for dt in db.scalars(select(Tracker.created_at).where(Tracker.owner_id == user_id)):
        d = _utc_day(dt)
        if d:
            activity_dates.add(d)
    for dt in db.scalars(
        select(TrackerItem.created_at)
        .join(Tracker, Tracker.id == TrackerItem.tracker_id)
        .where(Tracker.owner_id == user_id)
    ):
        d = _utc_day(dt)
        if d:
            activity_dates.add(d)
    for dt in db.scalars(select(Idea.created_at).where(Idea.author_id == user_id)):
        d = _utc_day(dt)
        if d:
            activity_dates.add(d)
    for dt in db.scalars(
        select(ClubPost.created_at).where(ClubPost.author_id == user_id)
    ):
        d = _utc_day(dt)
        if d:
            activity_dates.add(d)

    streak_days = compute_streak_days(activity_dates)
    build_streak = streak_days >= 3

    return [
        {
            "id": "ship_it",
            "earned": ship_it,
            "label": "First Build Shipped",
            "how": "Publish your first project in the directory.",
            "value": project_count,
        },
        {
            "id": "idea_garden",
            "earned": idea_garden,
            "label": "Idea Garden",
            "how": "Grow an idea in the Idea Garden to 10+ upvotes.",
            "value": top_votes,
        },
        {
            "id": "crew_found",
            "earned": crew_found,
            "label": "Crew Found",
            "how": "Join or start at least one club.",
            "value": club_count,
        },
        {
            "id": "build_streak",
            "earned": build_streak,
            "label": f"{streak_days} Day Streak" if build_streak else "3-Day Build Streak",
            "how": "Post or update a project, blog, idea, or tracker 3 days in a row.",
            "value": streak_days,
        },
        {
            "id": "club_unlocked",
            "earned": club_unlocked,
            "label": "Club Unlocked",
            "how": "Unlock an invite-only club with 3+ members.",
            "value": 1 if club_unlocked else 0,
        },
    ]


def earned_badge_ids(db: Session, user_id: int) -> set[str]:
    return {b["id"] for b in compute_badges(db, user_id) if b["earned"]}
