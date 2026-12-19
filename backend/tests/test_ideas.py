import pytest
from pydantic import ValidationError

from app.routers.ideas import CommentIn, IdeaIn

GOOD = {
    "title": "A zine swap",
    "body": "A monthly swap where young zine makers trade copies and feedback.",
}


def test_valid_idea():
    assert IdeaIn(**GOOD).tags == []


def test_short_title_rejected():
    with pytest.raises(ValidationError):
        IdeaIn(**{**GOOD, "title": "Hi"})


def test_unknown_tag_rejected():
    with pytest.raises(ValidationError):
        IdeaIn(**GOOD, tags=["Not a real tag"])


def test_duplicate_tags_removed():
    assert IdeaIn(**GOOD, tags=["Coding", "Coding"]).tags == ["Coding"]


def test_too_many_tags_rejected():
    with pytest.raises(ValidationError):
        IdeaIn(**GOOD, tags=["Coding", "Writing", "Other", "Nonprofit"])


def test_blank_comment_rejected():
    with pytest.raises(ValidationError):
        CommentIn(body="   ")
