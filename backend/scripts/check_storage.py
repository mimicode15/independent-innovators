"""Test S3-compatible image storage (Supabase Storage or Cloudflare R2).

Run from backend/ with your Render env vars exported (or in backend/.env):
    python -m scripts.check_storage
"""

import base64
import sys
import urllib.error
import urllib.request

from botocore.exceptions import BotoCoreError, ClientError

from app.core.config import settings
from app.core.storage import delete_image, r2, save_image, use_r2

# Valid 1x1 transparent PNG (67 bytes)
TINY_PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
)


def main() -> int:
    print("=== Storage configuration check ===")
    print(f"use_r2:          {use_r2()}")
    print(f"R2_BUCKET:       {settings.r2_bucket!r}")
    print(f"R2_ENDPOINT_URL: {settings.r2_endpoint_url!r}")
    print(f"R2_REGION:       {settings.r2_region!r}")
    print(f"R2_PUBLIC_URL:   {settings.r2_public_url!r}")

    if not use_r2():
        print("\nR2_BUCKET is empty — storage is using local ./uploads/ folder.")
        return 0

    warnings = []
    if ".storage.supabase.co" in settings.r2_public_url:
        warnings.append(
            "R2_PUBLIC_URL uses '.storage.supabase.co'. Supabase public object URLs "
            "must use 'https://<project-ref>.supabase.co/storage/v1/object/public/<bucket>'."
        )
    if ".supabase.co" in settings.r2_endpoint_url and settings.r2_region.strip() in ("", "auto"):
        warnings.append(
            "R2_REGION is 'auto' or empty, but Supabase S3 requires your exact project region "
            "(e.g. 'us-east-1', 'ap-southeast-1') from Supabase -> Storage -> S3 Access Keys."
        )
    for field in ("r2_bucket", "r2_endpoint_url", "r2_region", "r2_access_key_id", "r2_secret_access_key", "r2_public_url"):
        val = getattr(settings, field)
        if val != val.strip():
            warnings.append(f"{field.upper()} has leading or trailing whitespace.")
    for w in warnings:
        print(f"WARNING: {w}")

    print("\n1) Uploading 1x1 test PNG...")
    try:
        # Call boto3 directly first if needed, or save_image for full path
        url = save_image(TINY_PNG)
    except Exception as exc:
        # Also attempt raw put_object to surface exact botocore error code/message
        print(f"save_image raised: {type(exc).__name__}: {exc}")
        try:
            r2().put_object(
                Bucket=settings.r2_bucket.strip(),
                Key="check_storage_probe.png",
                Body=TINY_PNG,
                ContentType="image/png",
            )
        except ClientError as ce:
            err = ce.response.get("Error", {})
            print(f"botocore ClientError code={err.get('Code')} message={err.get('Message')}")
            print(f"HTTPStatusCode={ce.response.get('ResponseMetadata', {}).get('HTTPStatusCode')}")
        except BotoCoreError as be:
            print(f"botocore BotoCoreError: {type(be).__name__}: {be}")
        return 1

    print(f"Uploaded OK -> {url}")

    print("\n2) Fetching public URL over HTTP...")
    fetch_ok = False
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "ii-check-storage/1.0"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            body = resp.read()
            print(f"HTTP {resp.status} ({len(body)} bytes, content-type={resp.headers.get('Content-Type')})")
            fetch_ok = resp.status == 200 and body == TINY_PNG
            if not fetch_ok:
                print("ERROR: Fetched bytes did not match uploaded PNG.")
    except urllib.error.HTTPError as he:
        print(f"ERROR: Public fetch failed with HTTP {he.code}: {he.reason}")
        print("Hint: confirm the bucket is set to Public in Supabase Storage and R2_PUBLIC_URL is exact.")
    except Exception as exc:
        print(f"ERROR: Public fetch failed: {type(exc).__name__}: {exc}")

    print("\n3) Deleting test PNG...")
    delete_image(url)
    print("Deleted OK.")
    return 0 if fetch_ok else 1


if __name__ == "__main__":
    sys.exit(main())
