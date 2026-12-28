"""Security headers and rate limits applied to every request."""

import time
from urllib.parse import urlparse

from fastapi import Request
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.security import clerk_id_from

WRITES_PER_MINUTE = 60
READS_PER_MINUTE = 600
_hits: dict[str, list[float]] = {}  # in memory: run a single server process


def allow(key: str, limit: int, window: int = 60) -> bool:
    now = time.monotonic()
    if len(_hits) > 10_000:
        _hits.clear()
    recent = [t for t in _hits.get(key, []) if t > now - window]
    ok = len(recent) < limit
    if ok:
        recent.append(now)
    _hits[key] = recent
    return ok


def client_ip(request: Request) -> str:
    if settings.production:  # behind the host's proxy
        forwarded = request.headers.get("x-forwarded-for", "")
        if forwarded:
            return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def content_security_policy() -> str:
    clerk = settings.clerk_issuer.rstrip("/")
    r2 = urlparse(settings.r2_public_url)
    images = f"{r2.scheme}://{r2.netloc}" if r2.netloc else ""
    return "; ".join(
        [
            "default-src 'self'",
            f"script-src 'self' 'unsafe-inline' {clerk} https://challenges.cloudflare.com https://*.protect.clerk.com",
            f"connect-src 'self' {clerk} https://challenges.cloudflare.com https://*.protect.clerk.com:* https://clerk-telemetry.com",
            f"img-src 'self' data: https://img.clerk.com {images}".strip(),
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com",
            "frame-src 'self' https://challenges.cloudflare.com https://*.protect.clerk.com",
            "worker-src 'self' blob:",
            "object-src 'none'",
            "base-uri 'self'",
            "frame-ancestors 'none'",
        ]
    )


async def protect(request: Request, call_next):
    path = request.url.path
    if path.startswith("/api/") and path != "/api/health":
        write = request.method not in ("GET", "HEAD", "OPTIONS")
        who = (clerk_id_from(request) if write else None) or client_ip(request)
        limit = WRITES_PER_MINUTE if write else READS_PER_MINUTE
        if not allow(f"{'w' if write else 'r'}:{who}", limit):
            return JSONResponse(
                {"detail": "Too many requests. Please wait a minute."}, 429
            )
    response = await call_next(request)
    h = response.headers
    h["X-Content-Type-Options"] = "nosniff"
    h["X-Frame-Options"] = "DENY"
    h["Referrer-Policy"] = "strict-origin-when-cross-origin"
    if not path.startswith(("/docs", "/redoc")):
        h["Content-Security-Policy"] = content_security_policy()
    if settings.production:
        h["Strict-Transport-Security"] = "max-age=31536000"
    return response
