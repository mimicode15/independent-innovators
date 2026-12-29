"""Image uploads: S3-compatible storage (Supabase Storage or R2) when configured, local folder otherwise."""

import logging
import re
import uuid
from functools import lru_cache
from pathlib import Path

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import HTTPException

from app.core.config import settings

logger = logging.getLogger(__name__)

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
MAX_BYTES = 2 * 1024 * 1024
NAME_RE = re.compile(r"[0-9a-f]{32}\.(jpg|png|webp)")
TYPES = {"jpg": "image/jpeg", "png": "image/png", "webp": "image/webp"}


def _bucket() -> str:
    return settings.r2_bucket.strip()


def _public_url() -> str:
    return settings.r2_public_url.strip().rstrip("/")


def use_r2() -> bool:
    return bool(_bucket())


@lru_cache
def r2():
    endpoint = (
        settings.r2_endpoint_url.strip()
        or f"https://{settings.r2_account_id.strip()}.r2.cloudflarestorage.com"
    )
    return boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=settings.r2_access_key_id.strip(),
        aws_secret_access_key=settings.r2_secret_access_key.strip(),
        region_name=settings.r2_region.strip() or "auto",
        config=Config(
            signature_version="s3v4",
            s3={"addressing_style": "path"},
            request_checksum_calculation="when_required",
            response_checksum_validation="when_required",
        ),
    )


def detect_ext(data: bytes) -> str | None:
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None


def public_prefixes() -> list[str]:
    prefixes = ["/uploads/"]
    pub = _public_url()
    if pub:
        prefixes.append(pub + "/")
    return prefixes


def is_uploaded_url(url: str) -> bool:
    return any(
        url.startswith(p) and NAME_RE.fullmatch(url[len(p) :])
        for p in public_prefixes()
    )


def save_image(data: bytes) -> str:
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Image must be under 2 MB")
    ext = detect_ext(data)
    if not ext:
        raise HTTPException(400, "Please upload a PNG, JPG, or WebP image")
    name = f"{uuid.uuid4().hex}.{ext}"
    if use_r2():
        bucket = _bucket()
        try:
            r2().put_object(
                Bucket=bucket,
                Key=name,
                Body=data,
                ContentType=TYPES[ext],
            )
        except (ClientError, BotoCoreError) as exc:
            logger.exception("S3 image upload failed for bucket %s: %s", bucket, exc)
            raise HTTPException(502, "Image upload failed. Please try again.")
        return f"{_public_url()}/{name}"
    (UPLOAD_DIR / name).write_bytes(data)
    return f"/uploads/{name}"


def delete_image(url: str | None) -> None:
    if not url or not is_uploaded_url(url):
        return
    name = url.rsplit("/", 1)[1]
    try:
        if url.startswith("/uploads/"):
            (UPLOAD_DIR / name).unlink(missing_ok=True)
        elif use_r2():
            r2().delete_object(Bucket=_bucket(), Key=name)
    except Exception:
        logger.warning("Failed to delete orphaned image %s", name, exc_info=True)
