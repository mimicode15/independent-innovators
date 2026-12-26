"""Clerk tells us when a sign-in account changes or is deleted."""

import json

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session
from svix.webhooks import Webhook, WebhookVerificationError

from app.core.config import settings
from app.core.db import get_db
from app.models.user import User
from app.routers.auth import find_member
from app.services.accounts import delete_account
from app.services.clerk import primary_email

router = APIRouter(prefix="/api/webhooks", tags=["webhooks"])


@router.post("/clerk")
async def clerk_webhook(request: Request, db: Session = Depends(get_db)):
    if not settings.clerk_webhook_secret:
        raise HTTPException(503, "Webhooks are not configured")
    body = await request.body()
    try:
        Webhook(settings.clerk_webhook_secret).verify(body, dict(request.headers))
    except WebhookVerificationError as exc:
        raise HTTPException(400, "Bad signature") from exc

    event = json.loads(body)
    data = event.get("data", {})
    user = find_member(db, data.get("id", ""))
    if not user:
        return {"ok": True}  # nothing to sync (user.created lands here)
    if event.get("type") == "user.updated":
        email = primary_email(data)
        if email and not db.scalar(
            select(User.id).where(User.email == email, User.id != user.id)
        ):
            user.email = email
            db.commit()
    elif event.get("type") == "user.deleted" and user.status == "active":
        # Suspended rows stay, so a ban cannot be erased by deleting the sign-in.
        delete_account(db, user)
    return {"ok": True}
