"""Optional automated image safety screening via Groq Vision (free tier)."""

import base64
from io import BytesIO
import json
import logging

from fastapi import HTTPException
from groq import Groq
from PIL import Image
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.safety import ModerationLog
from app.models.user import User

logger = logging.getLogger(__name__)

IMAGE_POLICY = """You are the image safety reviewer for Independent Innovators, a community for young adult builders ages 16-25.
Inspect the image and decide if it is safe to display publicly as a project logo, profile icon, or banner.

Respond ONLY with JSON: {"verdict": "allow"} or {"verdict": "block", "category": "<reason>"}.

Block if the image contains:
- "sexual_romantic": nudity, sexually suggestive or explicit imagery, dating/romantic imagery.
- "violence": gore, graphic violence, weapons pointed at people, or self-harm imagery.
- "hate_harassment": hate symbols, slurs, or targeted harassment text.
- "personal_info": visible phone numbers, street addresses, school IDs, license plates, email addresses, or private chat invites/QR codes.
- "minor_safety": unsafe, suggestive, or unclothed photos of children or teens, or photos showing a school uniform/badge that identifies a specific school.

Allow original logos, illustrations, graphics, screenshots of projects, art, photos of physical builds, and ordinary clothed profile avatars/headshots that do not contain personal contact info or unsafe content.
"""

IMAGE_MESSAGES = {
    "sexual_romantic": "That image does not fit our community rules (no nudity, sexual, or romantic imagery).",
    "violence": "That image cannot be uploaded because it appears to show violence, weapons, or self-harm.",
    "hate_harassment": "That image cannot be uploaded because it appears to contain hate speech or harassment.",
    "personal_info": "Please remove personal contact details (phone numbers, addresses, emails, or IDs) from the image before uploading.",
    "minor_safety": "That photo cannot be uploaded under our youth safety rules. Please choose a different image.",
    "other": "That image does not fit our community guidelines. Please choose a different image.",
}


def _downscale_for_vision(image_bytes: bytes) -> str:
    """Create a compact base64 JPEG (max 768px) to keep vision tokens and latency low."""
    with Image.open(BytesIO(image_bytes)) as img:
        img.thumbnail((768, 768), Image.Resampling.LANCZOS)
        rgb = img.convert("RGB")
        buf = BytesIO()
        rgb.save(buf, format="JPEG", quality=80, optimize=True)
    return base64.b64encode(buf.getvalue()).decode("ascii")


def _classify_image(b64_jpeg: str) -> dict:
    client = Groq(api_key=settings.groq_api_key, timeout=12.0)
    resp = client.chat.completions.create(
        model=settings.image_moderation_model,
        temperature=0,
        max_tokens=80,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": IMAGE_POLICY},
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": "Review this uploaded image according to the safety policy and reply in JSON.",
                    },
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:image/jpeg;base64,{b64_jpeg}"},
                    },
                ],
            },
        ],
    )
    result = json.loads(resp.choices[0].message.content)
    if result.get("verdict") not in ("allow", "block"):
        raise ValueError("unexpected image verdict")
    if result["verdict"] == "block" and result.get("category") not in IMAGE_MESSAGES:
        result["category"] = "other"
    return result


def _log(
    db: Session,
    user: User | None,
    verdict: str,
    category: str | None,
    source: str,
    excerpt: str,
) -> None:
    db.add(
        ModerationLog(
            user_id=user.id if user else None,
            content_type="image",
            verdict=verdict,
            category=category,
            source=source,
            excerpt=excerpt[:300],
        )
    )
    db.commit()


def screen_image(db: Session, user: User, clean_bytes: bytes, purpose: str) -> str:
    """Screen an image before saving to storage. Returns a short moderation note.

    Raises HTTPException(400) on clear rejection, or HTTPException(503) in strict mode on API error.
    In default 'auto' mode, if the vision model is unavailable, allows the upload to proceed
    as 'pending' for admin review rather than breaking all uploads.
    """
    mode = (settings.image_moderation_mode or "auto").strip().lower()
    if mode == "off" or not settings.groq_api_key:
        if mode == "strict" and not settings.groq_api_key:
            raise HTTPException(
                503,
                "Image safety checking is temporarily unavailable. Please try again shortly.",
            )
        return "unscreened"

    try:
        b64 = _downscale_for_vision(clean_bytes)
        result = _classify_image(b64)
    except Exception:
        logger.warning("Image vision moderation failed for %s", purpose, exc_info=True)
        _log(db, user, "error", None, "image_ai_error", f"vision check failed ({purpose})")
        if mode == "strict":
            raise HTTPException(
                503,
                "Image safety checking is temporarily unavailable. Please try again shortly.",
            )
        return "ai_unavailable"

    if result["verdict"] == "block":
        cat = result["category"]
        _log(db, user, "block", cat, "image_ai", f"blocked {purpose} image ({cat})")
        raise HTTPException(400, IMAGE_MESSAGES[cat])

    return "ai_passed"
