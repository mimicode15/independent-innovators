import logging
import re
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

import app.models.blog  # noqa: F401
import app.models.club  # noqa: F401
import app.models.idea  # noqa: F401
import app.models.profile  # noqa: F401
import app.models.project  # noqa: F401
import app.models.safety  # noqa: F401
import app.models.tracker  # noqa: F401
import app.models.upload  # noqa: F401
import app.models.user  # noqa: F401
from app.core.config import settings
from app.core.storage import UPLOAD_DIR
from app.core.web import protect
from app.routers import (
    admin,
    auth,
    blog,
    clubs,
    ideas,
    profile,
    projects,
    reports,
    trackers,
    webhooks,
)

logger = logging.getLogger(__name__)

_SENSITIVE_QUERY_RE = re.compile(
    r'((?:__clerk_handshake|__clerk_db_jwt|__clerk_ticket|token|code)=)[^&\s"]+',
    re.IGNORECASE,
)
_INVITE_PATH_RE = re.compile(r'(/api/clubs/invite/)[^/?\s"]+')


def redact_log_text(text: str) -> str:
    text = _SENSITIVE_QUERY_RE.sub(r"\1[REDACTED]", text)
    text = _INVITE_PATH_RE.sub(r"\1[REDACTED]", text)
    return text


class _RedactAccessFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.msg, str):
            record.msg = redact_log_text(record.msg)
        if record.args:
            if isinstance(record.args, tuple):
                record.args = tuple(
                    redact_log_text(a) if isinstance(a, str) else a for a in record.args
                )
            elif isinstance(record.args, dict):
                record.args = {
                    k: redact_log_text(v) if isinstance(v, str) else v
                    for k, v in record.args.items()
                }
        return True


logging.getLogger("uvicorn.access").addFilter(_RedactAccessFilter())

DIST = (Path(__file__).resolve().parents[2] / "frontend" / "dist").resolve()

app = FastAPI(
    title="Independent Innovators",
    docs_url=None if settings.production else "/docs",
    redoc_url=None,
    openapi_url=None if settings.production else "/openapi.json",
)
app.middleware("http")(protect)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception(
        "Unhandled server error on %s %s",
        request.method,
        redact_log_text(str(request.url.path)),
    )
    return JSONResponse(
        status_code=500,
        content={"detail": "Something went wrong on our end. Please try again."},
    )


for r in (
    auth,
    profile,
    projects,
    ideas,
    clubs,
    blog,
    trackers,
    reports,
    admin,
    webhooks,
):
    app.include_router(r.router)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


@app.api_route("/api/health", methods=["GET", "HEAD"])
def health():
    return {"ok": True}


if DIST.is_dir():  # in production the same server also serves the website

    @app.get("/{path:path}", include_in_schema=False)
    def website(path: str):
        if path == "api" or path.startswith("api/"):
            raise HTTPException(404, "Not found")
        file = (DIST / path).resolve()
        if path and file.is_file() and file.is_relative_to(DIST):
            return FileResponse(file)
        return FileResponse(DIST / "index.html")
