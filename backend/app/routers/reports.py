from datetime import datetime, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.models.safety import Report
from app.models.user import User
from app.routers.auth import current_user
from app.services.content import reportable_owner

router = APIRouter(prefix="/api", tags=["reports"])


class ReportIn(BaseModel):
    content_type: Literal[
        "profile", "project", "idea", "comment", "club", "post", "blog"
    ]
    target: str = Field(min_length=1, max_length=80)
    reason: Literal[
        "harassment",
        "sexual_romantic",
        "unsafe_contact",
        "self_harm",
        "spam_scam",
        "other",
    ]
    details: str | None = Field(None, max_length=300)


@router.post("/reports", status_code=201)
def create_report(
    data: ReportIn, user: User = Depends(current_user), db: Session = Depends(get_db)
):
    owner = reportable_owner(db, user, data.content_type, data.target)
    if not owner:
        raise HTTPException(404, "We could not find that")
    if owner.id == user.id:
        raise HTTPException(400, "You cannot report your own page")

    since = datetime.now(timezone.utc) - timedelta(days=1)
    recent = (
        db.scalar(
            select(func.count())
            .select_from(Report)
            .where(Report.reporter_id == user.id, Report.created_at >= since)
        )
        or 0
    )
    if recent >= 20:
        raise HTTPException(
            429, "You have sent a lot of reports today. Please try again tomorrow."
        )

    already = db.scalar(
        select(Report.id).where(
            Report.reporter_id == user.id,
            Report.content_type == data.content_type,
            Report.target == data.target,
            Report.status == "open",
        )
    )
    if not already:
        db.add(
            Report(
                reporter_id=user.id,
                content_type=data.content_type,
                target=data.target,
                reason=data.reason,
                details=(data.details or "").strip() or None,
            )
        )
        db.commit()
    return {"ok": True}
