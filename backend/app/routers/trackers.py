from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.tracker import Tracker, TrackerItem
from app.models.user import User
from app.routers.auth import current_user
from app.routers.blog import active_user
from app.services.moderation import moderate

router = APIRouter(prefix="/api", tags=["trackers"])

MAX_TRACKERS = 10
MAX_ITEMS = 50


class TrackerIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str = Field(min_length=3, max_length=80)


class TrackerPatch(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str | None = Field(None, min_length=3, max_length=80)
    show_on_profile: bool | None = None


class ItemIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    text: str = Field(min_length=2, max_length=200)


class ItemPatch(BaseModel):
    done: bool


def tracker_out(db: Session, t: Tracker) -> dict:
    items = db.scalars(
        select(TrackerItem)
        .where(TrackerItem.tracker_id == t.id)
        .order_by(TrackerItem.id)
    ).all()
    return {
        "id": t.id,
        "title": t.title,
        "show_on_profile": t.show_on_profile,
        "items": [{"id": i.id, "text": i.text, "done": i.done} for i in items],
        "done": sum(1 for i in items if i.done),
        "total": len(items),
    }


def own_tracker(db: Session, tracker_id: int, user: User) -> Tracker:
    t = db.get(Tracker, tracker_id)
    if not t or t.owner_id != user.id:
        raise HTTPException(404, "Tracker not found")
    return t


def own_item(db: Session, item_id: int, user: User) -> tuple[TrackerItem, Tracker]:
    item = db.get(TrackerItem, item_id)
    t = db.get(Tracker, item.tracker_id) if item else None
    if not item or t.owner_id != user.id:
        raise HTTPException(404, "Item not found")
    return item, t


@router.get("/trackers")
def my_trackers(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Tracker).where(Tracker.owner_id == user.id).order_by(Tracker.id.desc())
    ).all()
    return [tracker_out(db, t) for t in rows]


@router.post("/trackers", status_code=201)
def create_tracker(
    data: TrackerIn, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    owned = (
        db.scalar(
            select(func.count()).select_from(Tracker).where(Tracker.owner_id == user.id)
        )
        or 0
    )
    if owned >= MAX_TRACKERS:
        raise HTTPException(400, f"You can keep up to {MAX_TRACKERS} trackers for now")
    moderate(db, user, "tracker", {"tracker title": data.title})
    t = Tracker(owner_id=user.id, title=data.title)
    db.add(t)
    db.commit()
    return tracker_out(db, t)


@router.put("/trackers/{tracker_id}")
def update_tracker(
    tracker_id: int,
    data: TrackerPatch,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    t = own_tracker(db, tracker_id, user)
    if data.title is not None and data.title != t.title:
        moderate(db, user, "tracker", {"tracker title": data.title})
        t.title = data.title
    if data.show_on_profile is not None:
        t.show_on_profile = data.show_on_profile
    db.commit()
    return tracker_out(db, t)


@router.delete("/trackers/{tracker_id}")
def delete_tracker(
    tracker_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    db.delete(own_tracker(db, tracker_id, user))
    db.commit()
    return {"ok": True}


@router.post("/trackers/{tracker_id}/items", status_code=201)
def add_item(
    tracker_id: int,
    data: ItemIn,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    t = own_tracker(db, tracker_id, user)
    count = (
        db.scalar(
            select(func.count())
            .select_from(TrackerItem)
            .where(TrackerItem.tracker_id == t.id)
        )
        or 0
    )
    if count >= MAX_ITEMS:
        raise HTTPException(400, f"A tracker can hold up to {MAX_ITEMS} items")
    moderate(db, user, "tracker", {"tracker item": data.text})
    db.add(TrackerItem(tracker_id=t.id, text=data.text))
    db.commit()
    return tracker_out(db, t)


@router.put("/tracker-items/{item_id}")
def update_item(
    item_id: int,
    data: ItemPatch,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    item, t = own_item(db, item_id, user)
    item.done = data.done
    db.commit()
    return tracker_out(db, t)


@router.delete("/tracker-items/{item_id}")
def delete_item(
    item_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    item, t = own_item(db, item_id, user)
    db.delete(item)
    db.commit()
    return tracker_out(db, t)


@router.get("/profiles/{username}/trackers")
def public_trackers(username: str, db: Session = Depends(get_db)):
    owner = active_user(db, username)
    rows = db.scalars(
        select(Tracker)
        .where(Tracker.owner_id == owner.id, Tracker.show_on_profile.is_(True))
        .order_by(Tracker.id.desc())
    ).all()
    return [tracker_out(db, t) for t in rows]
