"""Image uploads: Pillow re-encoding + S3-compatible storage (Supabase Storage or R2) or local folder."""

from io import BytesIO
import logging
import re
import threading
import uuid
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlparse

import boto3
import httpx
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import HTTPException
from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.config import settings

logger = logging.getLogger(__name__)

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
MAX_BYTES = 2 * 1024 * 1024
MAX_IMAGE_PIXELS = 25_000_000  # 25 MP cap against decompression bombs
MAX_DIMENSION = 1600  # downscale large photos to keep memory & bandwidth modest
NAME_RE = re.compile(r"[0-9a-f]{32}\.(jpg|png|webp)")
TYPES = {"jpg": "image/jpeg", "png": "image/png", "webp": "image/webp"}
ALLOWED_PIL_FORMATS = {"PNG", "JPEG", "WEBP"}

Image.MAX_IMAGE_PIXELS = MAX_IMAGE_PIXELS
_IMAGE_SEM = threading.Semaphore(2)  # cap concurrent Pillow decodes on 512 MB dyno


SUPABASE_HOST = re.compile(r"([a-z0-9]{20})(?:\.storage)?\.supabase\.(?:co|in)")
REGION_RE = re.compile(r"[a-z0-9-]{2,30}")
_region_override: dict[str, str] = {}


def _clean(value: str) -> str:
    """Drop stray spaces, quotes and backticks pasted into an env value."""
    return (value or "").strip().strip("\"'`").strip()


def _bucket() -> str:
    return _clean(settings.r2_bucket)


def _public_url() -> str:
    return _clean(settings.r2_public_url).rstrip("/")


def _supabase_ref(value: str) -> str:
    match = SUPABASE_HOST.search((value or "").lower())
    return match.group(1) if match else ""


def _endpoint_url() -> str:
    explicit = _clean(settings.r2_endpoint_url)
    # For Supabase, the S3 address follows from the project itself, so a
    # missing or mistyped R2_ENDPOINT_URL can't break uploads.
    ref = _supabase_ref(settings.r2_public_url) or _supabase_ref(explicit)
    if ref:
        return f"https://{ref}.storage.supabase.co/storage/v1/s3"
    if explicit:
        if "://" not in explicit and "." in explicit and " " not in explicit:
            explicit = "https://" + explicit
        return explicit
    account = _clean(settings.r2_account_id)
    if account:
        return f"https://{account}.r2.cloudflarestorage.com"
    return ""


def _region(endpoint: str) -> str:
    if endpoint in _region_override:
        return _region_override[endpoint]
    region = _clean(settings.r2_region).lower()
    return region if REGION_RE.fullmatch(region) else "auto"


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
            connect_timeout=8,
            read_timeout=15,
            retries={"max_attempts": 2},
        ),
    )


def r2():
    endpoint = _endpoint_url()
    try:
        parsed = urlparse(endpoint)
        valid = parsed.scheme in ("http", "https") and bool(parsed.netloc)
    except ValueError:
        valid = False
    if not valid:
        logger.error("Invalid or missing S3 endpoint URL (length %d)", len(endpoint))
        raise HTTPException(
            502,
            "Image storage endpoint is not configured properly. Please check R2_ENDPOINT_URL.",
        )
    key_id = _clean(settings.r2_access_key_id)
    secret = _clean(settings.r2_secret_access_key)
    if not key_id or not secret:
        logger.error("S3/R2 credentials are missing while R2_BUCKET is set")
        raise HTTPException(
            502,
            "Image storage credentials are missing on the server.",
        )
    return _r2_client(endpoint, key_id, secret, _region(endpoint))


def _put(**kwargs):
    """Upload, retrying once with region "auto" if Supabase rejects the region."""
    try:
        return r2().put_object(**kwargs)
    except ClientError as exc:
        endpoint = _endpoint_url()
        err = exc.response.get("Error", {})
        text = f"{err.get('Code', '')} {err.get('Message', '')}".lower()
        if (
            not _supabase_ref(endpoint)
            or _region(endpoint) == "auto"
            or not ("signature" in text or "region" in text)
        ):
            raise
        _region_override[endpoint] = "auto"
        try:
            return r2().put_object(**kwargs)
        except Exception:
            _region_override.pop(endpoint, None)
            raise exc


def detect_ext(data: bytes) -> str | None:
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None


def sanitize_image(data: bytes) -> tuple[bytes, str]:
    """Validate, EXIF-transpose, downscale, strip all metadata, and re-encode an image."""
    if not data:
        raise HTTPException(400, "Uploaded file is empty")
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Image must be under 2 MB")
    if not detect_ext(data):
        raise HTTPException(400, "Please upload a PNG, JPG, or WebP image")

    with _IMAGE_SEM:
        return _sanitize_image_locked(data)


def _sanitize_image_locked(data: bytes) -> tuple[bytes, str]:
    try:
        with Image.open(BytesIO(data)) as img:
            if img.format not in ALLOWED_PIL_FORMATS:
                raise HTTPException(400, "Please upload a PNG, JPG, or WebP image")
            w, h = img.size
            if w <= 0 or h <= 0 or (w * h) > MAX_IMAGE_PIXELS:
                raise HTTPException(400, "Image dimensions are too large")
            # Apply EXIF orientation before stripping metadata.
            img = ImageOps.exif_transpose(img)
            img.load()
            if max(img.size) > MAX_DIMENSION:
                img.thumbnail((MAX_DIMENSION, MAX_DIMENSION), Image.Resampling.LANCZOS)

            has_alpha = img.mode in ("RGBA", "LA") or (
                img.mode == "P" and "transparency" in img.info
            )
            out = BytesIO()
            if has_alpha:
                clean = Image.new("RGBA", img.size)
                clean.paste(img.convert("RGBA"))
                clean.save(out, format="PNG", optimize=True)
                ext = "png"
            else:
                clean = Image.new("RGB", img.size)
                clean.paste(img.convert("RGB"))
                clean.save(out, format="JPEG", quality=85, optimize=True)
                ext = "jpg"
            clean_bytes = out.getvalue()
    except HTTPException:
        raise
    except Image.DecompressionBombError:
        raise HTTPException(400, "Image dimensions are too large")
    except (UnidentifiedImageError, OSError, SyntaxError, ValueError):
        raise HTTPException(400, "That file is not a valid PNG, JPG, or WebP image")

    if len(clean_bytes) > MAX_BYTES:
        raise HTTPException(413, "Processed image is still over 2 MB; please use a smaller image")
    return clean_bytes, ext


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


def store_clean_image(clean_bytes: bytes, ext: str) -> str:
    """Persist already-validated, re-encoded image bytes to S3 or local disk."""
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
            _put(
                Bucket=bucket,
                Key=name,
                Body=clean_bytes,
                ContentType=TYPES[ext],
                CacheControl="public, max-age=31536000, immutable",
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
        (UPLOAD_DIR / name).write_bytes(clean_bytes)
    except OSError:
        logger.exception("Failed to write uploaded image %s to local disk", name)
        raise HTTPException(502, "Could not save image on server. Please try again.")
    return f"/uploads/{name}"


def save_image(data: bytes) -> str:
    clean_bytes, ext = sanitize_image(data)
    return store_clean_image(clean_bytes, ext)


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


def storage_self_test() -> dict:
    """Upload, read back, and delete a tiny 1x1 PNG test object without leaking secrets."""
    buf = BytesIO()
    Image.new("RGB", (1, 1), color=(17, 122, 122)).save(buf, format="PNG")
    payload = buf.getvalue()
    key = f"_self_test_{uuid.uuid4().hex}.png"

    result = {
        "ok": False,
        "backend": "s3" if use_r2() else "local",
        "bucket_configured": bool(_bucket()),
        "public_url_configured": bool(_public_url()),
        "put_ok": False,
        "read_ok": False,
        "public_fetch_ok": None,
        "delete_ok": False,
        "error_code": None,
        "detail": "",
    }

    if not use_r2():
        path = UPLOAD_DIR / key
        try:
            UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
            path.write_bytes(payload)
            result["put_ok"] = True
            got = path.read_bytes()
            result["read_ok"] = got == payload
            path.unlink(missing_ok=True)
            result["delete_ok"] = not path.exists()
            result["ok"] = result["put_ok"] and result["read_ok"] and result["delete_ok"]
            result["detail"] = "Local upload folder read/write/delete succeeded."
        except Exception as exc:
            result["error_code"] = type(exc).__name__
            result["detail"] = "Local upload folder test failed."
        return result

    bucket = _bucket()
    pub = _public_url()
    try:
        client = r2()
    except HTTPException as exc:
        result["error_code"] = f"HTTP_{exc.status_code}"
        result["detail"] = str(exc.detail)
        return result

    try:
        _put(Bucket=bucket, Key=key, Body=payload, ContentType="image/png")
        client = r2()
        result["put_ok"] = True
        obj = client.get_object(Bucket=bucket, Key=key)
        got = obj["Body"].read()
        result["read_ok"] = got == payload
        if pub:
            try:
                resp = httpx.get(f"{pub}/{key}", timeout=8)
                result["public_fetch_ok"] = resp.status_code == 200 and resp.content == payload
            except Exception:
                result["public_fetch_ok"] = False
    except ClientError as exc:
        code = exc.response.get("Error", {}).get("Code", "ClientError")
        status = exc.response.get("ResponseMetadata", {}).get("HTTPStatusCode")
        result["error_code"] = str(code)
        message = str(exc.response.get("Error", {}).get("Message", ""))[:200]
        result["detail"] = (
            f"S3 error {code} (HTTP {status}): {message} "
            "Check R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET and R2_REGION."
        )
    except BotoCoreError as exc:
        result["error_code"] = type(exc).__name__
        result["detail"] = "Could not connect to S3 endpoint. Check R2_ENDPOINT_URL and R2_REGION."
    except Exception as exc:
        result["error_code"] = type(exc).__name__
        result["detail"] = "Unexpected storage error during self-test."
    finally:
        if result["put_ok"]:
            try:
                client.delete_object(Bucket=bucket, Key=key)
                result["delete_ok"] = True
            except Exception:
                result["delete_ok"] = False

    result["ok"] = bool(
        result["put_ok"]
        and result["read_ok"]
        and result["delete_ok"]
        and (result["public_fetch_ok"] is not False)
    )
    if result["ok"]:
        result["detail"] = "S3 upload, readback, public fetch, and delete all succeeded."
    elif not result["detail"] and result["public_fetch_ok"] is False:
        result["error_code"] = "PUBLIC_URL_UNREACHABLE"
        result["detail"] = "S3 upload worked, but R2_PUBLIC_URL could not fetch the uploaded object. Check that the bucket is public and R2_PUBLIC_URL matches."
    return result
