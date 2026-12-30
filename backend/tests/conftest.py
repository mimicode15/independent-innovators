"""Isolate all pytest runs from real .env secrets (Groq, S3/R2, Clerk, SIGNUP_LIMIT)."""

import pytest

from app.core import storage, web
from app.core.config import settings


@pytest.fixture(autouse=True)
def _isolate_test_env(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "groq_api_key", "")
    monkeypatch.setattr(settings, "image_moderation_mode", "off")
    monkeypatch.setattr(settings, "r2_bucket", "")
    monkeypatch.setattr(settings, "r2_public_url", "")
    monkeypatch.setattr(settings, "r2_endpoint_url", "")
    monkeypatch.setattr(settings, "r2_access_key_id", "")
    monkeypatch.setattr(settings, "r2_secret_access_key", "")
    monkeypatch.setattr(settings, "r2_account_id", "")
    monkeypatch.setattr(settings, "r2_region", "auto")
    storage._region_override.clear()
    monkeypatch.setattr(settings, "signup_limit", 0)
    monkeypatch.setattr(settings, "production", False)
    monkeypatch.setattr(settings, "csp_allow_unsafe_inline", False)
    monkeypatch.setattr(storage, "UPLOAD_DIR", tmp_path / "uploads")
    storage.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    web._hits.clear()
