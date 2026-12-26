"""Sign-in is handled by Clerk. This links a Clerk user to a local member."""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.security import clerk_id_from
from app.models.user import User
from app.services import clerk
from app.services.accounts import delete_account
from app.services.moderation import moderate

router = APIRouter(prefix="/api/auth", tags=["auth"])


class SetupIn(BaseModel):
    username: str = Field(pattern=r"^[a-zA-Z0-9_]{3,30}$")
    age_band: Literal["16-17", "18+"]
    accepted_rules: Literal[True]


def user_out(u: User) -> dict:
    return {
        "id": u.id,
        "email": u.email,
        "username": u.username,
        "age_band": u.age_band,
        "role": u.role,
    }


def require_clerk(request: Request) -> str:
    clerk_id = clerk_id_from(request)
    if not clerk_id:
        raise HTTPException(401, "Not signed in")
    return clerk_id


def find_member(db: Session, clerk_id: str) -> User | None:
    return db.scalar(select(User).where(User.clerk_id == clerk_id))


def check_active(user: User) -> User:
    if user.status != "active":
        raise HTTPException(403, "This account is suspended")
    return user


def current_user(
    clerk_id: str = Depends(require_clerk), db: Session = Depends(get_db)
) -> User:
    user = find_member(db, clerk_id)
    if not user:
        raise HTTPException(403, "Finish setting up your account")
    return check_active(user)


@router.post("/session")
def session(clerk_id: str = Depends(require_clerk), db: Session = Depends(get_db)):
    """Called after sign-in. Connects an older account that has the same email."""
    user = find_member(db, clerk_id)
    if not user:
        email = clerk.verified_email(clerk_id)
        user = db.scalar(select(User).where(User.email == email))
        if not user:
            return {"needs_setup": True}
        if user.clerk_id:
            raise HTTPException(403, "This email cannot be used. Contact the admin.")
        user.clerk_id = clerk_id
        db.commit()
    return {"needs_setup": False, "user": user_out(check_active(user))}


@router.post("/setup", status_code=201)
def setup(
    data: SetupIn,
    clerk_id: str = Depends(require_clerk),
    db: Session = Depends(get_db),
):
    if find_member(db, clerk_id):
        raise HTTPException(409, "Your account is already set up")
    email = clerk.verified_email(clerk_id)
    if db.scalar(select(User.id).where(User.email == email)):
        raise HTTPException(409, "That email already has an account")
    if db.scalar(
        select(User.id).where(func.lower(User.username) == data.username.lower())
    ):
        raise HTTPException(409, "That username is already taken")
    moderate(db, None, "username", {"username": data.username})
    user = User(
        clerk_id=clerk_id,
        email=email,
        username=data.username,
        age_band=data.age_band,
    )
    db.add(user)
    db.commit()
    return user_out(user)


@router.get("/me")
def me(user: User = Depends(current_user)):
    return user_out(user)


@router.delete("/me")
def delete_me(user: User = Depends(current_user), db: Session = Depends(get_db)):
    clerk.delete_user(user.clerk_id)
    delete_account(db, user)
    return {"ok": True}
