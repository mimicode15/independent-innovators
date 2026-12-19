from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

import app.models.idea  # noqa: F401
import app.models.profile  # noqa: F401
import app.models.project  # noqa: F401
import app.models.safety  # noqa: F401
import app.models.user  # noqa: F401
from app.core.storage import UPLOAD_DIR
from app.routers import admin, auth, ideas, profile, projects, reports

app = FastAPI(title="Independent Innovators")
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(projects.router)
app.include_router(ideas.router)
app.include_router(reports.router)
app.include_router(admin.router)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


@app.get("/api/health")
def health():
    return {"ok": True}
