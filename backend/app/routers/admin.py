from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.safety import ModerationLog, Report
from app.models.user import User
from app.routers.auth import current_user
from app.services.content import owner_of, preview, remove_content

router = APIRouter(prefix="/api/admin", tags=["admin"])


def require_admin(user: User = Depends(current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(403, "Admins only")
    return user


class ResolveIn(BaseModel):
    action: Literal["dismiss", "remove", "suspend"]


@router.get("/reports")
def list_reports(
    status: Literal["open", "resolved"] = "open",
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    stmt = select(Report, User.username).join(User, User.id == Report.reporter_id)
    stmt = (
        stmt.where(Report.status == "open")
        if status == "open"
        else stmt.where(Report.status != "open")
    )
    rows = db.execute(stmt.order_by(Report.created_at.desc()).limit(100)).all()
    out = []
    for r, reporter in rows:
        owner = owner_of(db, r.content_type, r.target)
        out.append(
            {
                "id": r.id,
                "content_type": r.content_type,
                "target": r.target,
                "reason": r.reason,
                "details": r.details,
                "reporter": reporter,
                "owner": owner.username if owner else None,
                "preview": preview(db, r.content_type, r.target),
                "created_at": r.created_at.isoformat(),
            }
        )
    return out


@router.post("/reports/{report_id}/resolve")
def resolve(
    report_id: int,
    data: ResolveIn,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    r = db.get(Report, report_id)
    if not r or r.status != "open":
        raise HTTPException(404, "Report not found")

    if data.action != "dismiss":
        owner = owner_of(db, r.content_type, r.target)
        if owner and owner.role == "admin":
            raise HTTPException(400, "You cannot take action against an admin")
        remove_content(db, r.content_type, r.target)
        if data.action == "suspend" and owner:
            owner.status = "suspended"

    now = datetime.now(timezone.utc)
    same = db.scalars(
        select(Report).where(
            Report.status == "open",
            Report.content_type == r.content_type,
            Report.target == r.target,
        )
    ).all()
    for item in same:
        item.status, item.resolution = "resolved", data.action
        item.resolved_by, item.resolved_at = admin.id, now
    db.commit()
    return {"ok": True}


@router.get("/moderation-log")
def moderation_log(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.execute(
        select(ModerationLog, User.username)
        .outerjoin(User, User.id == ModerationLog.user_id)
        .order_by(ModerationLog.created_at.desc())
        .limit(50)
    ).all()
    return [
        {
            "id": m.id,
            "username": u,
            "content_type": m.content_type,
            "verdict": m.verdict,
            "category": m.category,
            "source": m.source,
            "excerpt": m.excerpt,
            "created_at": m.created_at.isoformat(),
        }
        for m, u in rows
    ]
