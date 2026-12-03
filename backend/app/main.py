from fastapi import FastAPI

from app.core.db import Base, engine
from app.models import user  # noqa: F401  (registers the table)
from app.routers import auth

Base.metadata.create_all(engine)

app = FastAPI(title="Independent Innovators")
app.include_router(auth.router)


@app.get("/api/health")
def health():
    return {"ok": True}
