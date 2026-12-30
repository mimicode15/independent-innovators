"""Image uploads: S3-compatible storage (Supabase Storage or R2) when configured, local folder otherwise."""

import logging
import re
import uuid
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlparse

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


def _endpoint_url() -> str:
    explicit = settings.r2_endpoint_url.strip()
    if explicit:
        return explicit
    account = settings.r2_account_id.strip()
    if account:
        return f"https://{account}.r2.cloudflarestorage.com"
    return ""


def use_r2() -> bool:
    return bool(_bucket())


@lru_cache
def _r2_client(endpoint: str, key_id: str, secret: str, region: str):
    return boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=key_id,
        aws_secret_access_key=secret,
        region_name=region or "auto",
        config=Config(
            signature_version="s3v4",
            s3={"addressing_style": "path"},
            request_checksum_calculation="when_required",
            response_checksum_validation="when_required",
        ),
    )


def r2():
    endpoint = _endpoint_url()
    parsed = urlparse(endpoint)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        logger.error("Invalid S3/R2 endpoint URL configured: %r", endpoint)
        raise HTTPException(
            502,
            "Image storage endpoint is not configured properly. Please check R2_ENDPOINT_URL.",
        )
    key_id = settings.r2_access_key_id.strip()
    secret = settings.r2_secret_access_key.strip()
    if not key_id or not secret:
        logger.error("S3/R2 credentials are missing while R2_BUCKET is set")
        raise HTTPException(
            502,
            "Image storage credentials are missing on the server.",
        )
    return _r2_client(endpoint, key_id, secret, settings.r2_region.strip() or "auto")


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
    if not data:
        raise HTTPException(400, "Uploaded file is empty")
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Image must be under 2 MB")
    ext = detect_ext(data)
    if not ext:
        raise HTTPException(400, "Please upload a PNG, JPG, or WebP image")
    name = f"{uuid.uuid4().hex}.{ext}"
    if use_r2():
        bucket = _bucket()
        pub = _public_url()
        if not pub:
            logger.error("R2_PUBLIC_URL is empty while R2_BUCKET is set")
            raise HTTPException(
                502,
                "Image storage public URL is not configured on the server.",
            )
        try:
            r2().put_object(
                Bucket=bucket,
                Key=name,
                Body=data,
                ContentType=TYPES[ext],
            )
        except HTTPException:
            raise
        except ClientError as exc:
            code = exc.response.get("Error", {}).get("Code", "ClientError")
            status = exc.response.get("ResponseMetadata", {}).get("HTTPStatusCode")
            logger.exception(
                "S3 image upload failed for bucket %s (code=%s, status=%s)",
                bucket,
                code,
                status,
            )
            raise HTTPException(
                502,
                f"Image storage rejected the upload ({code}). Please check storage settings.",
            )
        except BotoCoreError as exc:
            logger.exception("S3 transport error for bucket %s: %s", bucket, exc)
            raise HTTPException(
                502,
                "Could not reach image storage. Please try again in a moment.",
            )
        except Exception:
            logger.exception("Unexpected error during S3 image upload for bucket %s", bucket)
            raise HTTPException(
                502,
                "Image upload failed due to a storage error. Please try again.",
            )
        return f"{pub}/{name}"
    try:
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
        (UPLOAD_DIR / name).write_bytes(data)
    except OSError:
        logger.exception("Failed to write uploaded image %s to local disk", name)
        raise HTTPException(502, "Could not save image on server. Please try again.")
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
