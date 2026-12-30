"""Security headers, request size limits, and rate limits applied to every request."""

import ipaddress
import time
from urllib.parse import urlparse

from fastapi import Request
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.security import clerk_id_from

WRITES_PER_MINUTE = 60
READS_PER_MINUTE = 600
MAX_API_BODY_BYTES = 256 * 1024  # 256 KB for JSON API calls
MAX_UPLOAD_BODY_BYTES = 3 * 1024 * 1024  # 3 MB overhead for 2 MB multipart image uploads
MAX_RATE_LIMIT_KEYS = 5_000

_hits: dict[str, list[float]] = {}  # in memory: run a single server process


class _PayloadTooLarge(Exception):
    pass


def allow(key: str, limit: int, window: int = 60) -> bool:
    now = time.monotonic()
    if len(_hits) > MAX_RATE_LIMIT_KEYS:
        cutoff = now - window
        stale = [k for k, ts in _hits.items() if not ts or ts[-1] <= cutoff]
        for k in stale:
            _hits.pop(k, None)
        if len(_hits) > MAX_RATE_LIMIT_KEYS:
            _hits.clear()
    recent = [t for t in _hits.get(key, []) if t > now - window]
    ok = len(recent) < limit
    if ok:
        recent.append(now)
    _hits[key] = recent
    return ok


def _valid_ip(raw: str) -> str | None:
    candidate = raw.strip()
    if not candidate:
        return None
    try:
        return str(ipaddress.ip_address(candidate))
    except ValueError:
        return None


def client_ip(request: Request) -> str:
    """Resolve client IP safely behind Render's Cloudflare proxy.

    Never trust the leftmost X-Forwarded-For entry (trivially spoofed by clients),
    and do not trust True-Client-IP (only set by Cloudflare Enterprise).
    Behind Cloudflare/Render, CF-Connecting-IP is overwritten at the edge;
    otherwise fall back to the rightmost valid hop in X-Forwarded-For.
    """
    if settings.production:
        val = _valid_ip(request.headers.get("cf-connecting-ip", ""))
        if val:
            return val
        forwarded = request.headers.get("x-forwarded-for", "")
        if forwarded:
            parts = [p.strip() for p in forwarded.split(",") if p.strip()]
            for part in reversed(parts):
                val = _valid_ip(part)
                if val:
                    return val
    return request.client.host if request.client else "unknown"


def _route_limit(path: str, method: str) -> tuple[str, int]:
    """Return (bucket_name, per_minute_limit) for API paths."""
    is_write = method not in ("GET", "HEAD", "OPTIONS")
    if path in ("/api/uploads", "/api/profile/me/image") and is_write:
        return "upload", 10
    if path == "/api/auth/setup" and is_write:
        return "auth_setup", 10
    if path == "/api/auth/session" and is_write:
        return "auth_session", 30
    if path == "/api/reports" and is_write:
        return "report", 10
    if path.startswith("/api/clubs/invite/"):
        return "invite", 15
    if is_write and (
        path.startswith("/api/tracker-items/")
        or path.endswith("/vote")
        or path.endswith("/interest")
    ):
        return "toggle", 120
    if is_write and path.startswith(
        ("/api/projects", "/api/ideas", "/api/clubs", "/api/blog", "/api/trackers", "/api/profile")
    ):
        return "content_write", 30
    if is_write:
        return "w", WRITES_PER_MINUTE
    return "r", READS_PER_MINUTE


def _is_authenticated_or_private_api(request: Request, path: str) -> bool:
    if not path.startswith("/api/"):
        return False
    if request.headers.get("authorization"):
        return True
    return path.startswith(
        (
            "/api/auth/",
            "/api/admin/",
            "/api/profile/me",
            "/api/trackers",
            "/api/blog/mine",
            "/api/projects/mine",
            "/api/clubs/mine",
        )
    )


def content_security_policy() -> str:
    clerk = settings.clerk_issuer.rstrip("/")
    r2 = urlparse(settings.r2_public_url)
    images = f"{r2.scheme}://{r2.netloc}" if r2.netloc else ""
    inline = " 'unsafe-inline'" if settings.csp_allow_unsafe_inline else ""
    return "; ".join(
        [
            "default-src 'self'",
            f"script-src 'self'{inline} {clerk} https://challenges.cloudflare.com https://*.protect.clerk.com",
            f"connect-src 'self' {clerk} https://challenges.cloudflare.com https://*.protect.clerk.com:* https://clerk-telemetry.com",
            f"img-src 'self' data: https://img.clerk.com {images}".strip(),
            "style-src 'self' 'unsafe-inline'",
            "font-src 'self'",
            "frame-src 'self' https://challenges.cloudflare.com https://*.protect.clerk.com",
            "worker-src 'self' blob:",
            "form-action 'self'",
            "object-src 'none'",
            "base-uri 'self'",
            "frame-ancestors 'none'",
        ]
    )


async def protect(request: Request, call_next):
    path = request.url.path
    if path.startswith("/api/") and path != "/api/health":
        max_body = (
            MAX_UPLOAD_BODY_BYTES
            if path in ("/api/uploads", "/api/profile/me/image")
            else MAX_API_BODY_BYTES
        )
        # Enforce request body size limit for both Content-Length and chunked transfers.
        cl = request.headers.get("content-length")
        if cl:
            try:
                size = int(cl)
            except ValueError:
                return JSONResponse({"detail": "Invalid Content-Length header"}, 400)
            if size > max_body:
                return JSONResponse({"detail": "Request payload is too large."}, 413)
        elif request.method not in ("GET", "HEAD", "OPTIONS"):
            received = 0
            orig_receive = request._receive

            async def limited_receive():
                nonlocal received
                msg = await orig_receive()
                if msg.get("type") == "http.request":
                    received += len(msg.get("body", b""))
                    if received > max_body:
                        raise _PayloadTooLarge()
                return msg

            request._receive = limited_receive

        bucket, limit = _route_limit(path, request.method)
        is_write = request.method not in ("GET", "HEAD", "OPTIONS")
        who = (clerk_id_from(request) if is_write else None) or client_ip(request)
        if not allow(f"{bucket}:{who[:128]}", limit):
            return JSONResponse(
                {"detail": "Too many requests. Please wait a minute."}, 429
            )

    try:
        response = await call_next(request)
    except _PayloadTooLarge:
        return JSONResponse({"detail": "Request payload is too large."}, 413)

    h = response.headers
    h["X-Content-Type-Options"] = "nosniff"
    h["X-Frame-Options"] = "DENY"
    h["Referrer-Policy"] = "strict-origin-when-cross-origin"
    h["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
    if not path.startswith(("/docs", "/redoc")):
        h["Content-Security-Policy"] = content_security_policy()
    if settings.production:
        h["Strict-Transport-Security"] = "max-age=31536000"
    if _is_authenticated_or_private_api(request, path):
        h["Cache-Control"] = "no-store"
    return response
