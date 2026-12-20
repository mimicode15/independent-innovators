import pytest
from pydantic import ValidationError

from app.routers.clubs import ClubIn, PostIn

GOOD = {
    "name": "Zine makers",
    "description": "A club for teen zine makers.",
    "visibility": "public",
}


def test_valid_club():
    assert ClubIn(**GOOD).visibility == "public"


def test_bad_visibility_rejected():
    with pytest.raises(ValidationError):
        ClubIn(**{**GOOD, "visibility": "secret"})


def test_short_name_rejected():
    with pytest.raises(ValidationError):
        ClubIn(**{**GOOD, "name": "ab"})


def test_blank_post_rejected():
    with pytest.raises(ValidationError):
        PostIn(body="   ")


def test_reply_parent_is_optional():
    assert PostIn(body="hello there").parent_id is None
