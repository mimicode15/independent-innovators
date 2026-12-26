"""Server-to-server calls to Clerk."""

import httpx
from fastapi import HTTPException

from app.core.config import settings

API = "https://api.clerk.com/v1"


def _call(method: str, path: str) -> httpx.Response:
    try:
        return httpx.request(
            method,
            API + path,
            headers={"Authorization": f"Bearer {settings.clerk_secret_key}"},
            timeout=10,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(502, "Sign-in service is unavailable") from exc


def primary_email(data: dict) -> str | None:
    """The primary email address, only if Clerk has verified it."""
    for e in data.get("email_addresses", []):
        if e.get("id") == data.get("primary_email_address_id"):
            if (e.get("verification") or {}).get("status") == "verified":
                return e["email_address"].lower()
    return None


def verified_email(clerk_id: str) -> str:
    res = _call("GET", f"/users/{clerk_id}")
    if res.status_code != 200:
        raise HTTPException(502, "Sign-in service is unavailable")
    email = primary_email(res.json())
    if not email:
        raise HTTPException(403, "Please verify your email address first")
    return email


def delete_user(clerk_id: str) -> None:
    if _call("DELETE", f"/users/{clerk_id}").status_code not in (200, 404):
        raise HTTPException(502, "We could not delete your sign-in. Try again.")
