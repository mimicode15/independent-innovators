from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

import app.models.blog  # noqa: F401
import app.models.club  # noqa: F401
import app.models.idea  # noqa: F401
import app.models.profile  # noqa: F401
import app.models.project  # noqa: F401
import app.models.safety  # noqa: F401
import app.models.tracker  # noqa: F401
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

DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"

app = FastAPI(
    title="Independent Innovators",
    docs_url=None if settings.production else "/docs",
    redoc_url=None,
    openapi_url=None if settings.production else "/openapi.json",
)
app.middleware("http")(protect)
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
