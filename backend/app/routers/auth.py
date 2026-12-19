from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.security import hash_password, make_token, read_token, verify_password
from app.models.user import User
from app.services.moderation import moderate

router = APIRouter(prefix="/api/auth", tags=["auth"])


class RegisterIn(BaseModel):
    email: EmailStr
    username: str = Field(pattern=r"^[a-zA-Z0-9_]{3,30}$")
    password: str = Field(min_length=8, max_length=128)
    age_band: Literal["16-17", "18+"]
    accepted_rules: Literal[True]


class LoginIn(BaseModel):
    email: EmailStr
    password: str


def user_out(u: User) -> dict:
    return {
        "id": u.id,
        "email": u.email,
        "username": u.username,
        "age_band": u.age_band,
        "role": u.role,
    }


def start_session(res: Response, user_id: int) -> None:
    res.set_cookie(
        "session", make_token(user_id), httponly=True, samesite="lax", max_age=7 * 86400
    )


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    uid = read_token(request.cookies.get("session", ""))
    user = db.get(User, uid) if uid else None
    if not user:
        raise HTTPException(401, "Not signed in")
    if user.status != "active":
        raise HTTPException(403, "This account is suspended")
    return user


@router.post("/register", status_code=201)
def register(data: RegisterIn, res: Response, db: Session = Depends(get_db)):
    email = data.email.lower()
    taken = db.scalar(
        select(User).where(or_(User.email == email, User.username == data.username))
    )
    if taken:
        raise HTTPException(409, "That email or username is already taken")
    moderate(db, None, "username", {"username": data.username})
    user = User(
        email=email,
        username=data.username,
        password_hash=hash_password(data.password),
        age_band=data.age_band,
    )
    db.add(user)
    db.commit()
    start_session(res, user.id)
    return user_out(user)


@router.post("/login")
def login(data: LoginIn, res: Response, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if not user or not verify_password(user.password_hash, data.password):
        raise HTTPException(401, "Wrong email or password")
    if user.status != "active":
        raise HTTPException(403, "This account is suspended")
    start_session(res, user.id)
    return user_out(user)


@router.post("/logout")
def logout(res: Response):
    res.delete_cookie("session")
    return {"ok": True}


@router.get("/me")
def me(user: User = Depends(current_user)):
    return user_out(user)
