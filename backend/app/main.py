from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

import app.models.blog  # noqa: F401
import app.models.club  # noqa: F401
import app.models.idea  # noqa: F401
import app.models.profile  # noqa: F401
import app.models.project  # noqa: F401
import app.models.safety  # noqa: F401
import app.models.tracker  # noqa: F401
import app.models.user  # noqa: F401
from app.core.storage import UPLOAD_DIR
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
)

app = FastAPI(title="Independent Innovators")
for r in (auth, profile, projects, ideas, clubs, blog, trackers, reports, admin):
    app.include_router(r.router)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


@app.get("/api/health")
def health():
    return {"ok": True}
