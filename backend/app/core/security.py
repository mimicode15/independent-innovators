"""Checks the short-lived session tokens that Clerk issues."""

from functools import lru_cache

import jwt
from fastapi import Request

from app.core.config import settings


@lru_cache
def _jwks() -> jwt.PyJWKClient:
    url = settings.clerk_issuer.rstrip("/") + "/.well-known/jwks.json"
    return jwt.PyJWKClient(url, cache_keys=True, timeout=5)


def signing_key(token: str):
    return _jwks().get_signing_key_from_jwt(token).key


def read_clerk_token(token: str) -> str | None:
    """Return the Clerk user id, or None if the token is not valid."""
    if not token or not settings.clerk_issuer:
        return None
    try:
        claims = jwt.decode(
            token,
            signing_key(token),
            algorithms=["RS256"],
            issuer=settings.clerk_issuer.rstrip("/"),
            leeway=5,
            options={"require": ["exp", "iat", "sub", "iss"]},
        )
    except jwt.PyJWTError:
        return None
    azp = claims.get("azp")
    if azp and azp not in settings.origins:
        return None
    return claims["sub"]


def clerk_id_from(request: Request) -> str | None:
    scheme, _, token = request.headers.get("authorization", "").partition(" ")
    return read_clerk_token(token) if scheme.lower() == "bearer" else None
