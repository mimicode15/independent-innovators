import pytest
from pydantic import ValidationError

from app.routers.blog import BlogIn, excerpt
from app.routers.trackers import ItemIn, TrackerPatch


def test_valid_blog_defaults_to_draft():
    assert (
        BlogIn(title="My first post", body="Hello world, this is a post.").is_public
        is False
    )


def test_short_body_rejected():
    with pytest.raises(ValidationError):
        BlogIn(title="Hello", body="short")


def test_excerpt_strips_markdown():
    assert excerpt("# Hi **there**") == "Hi there"


def test_blank_item_rejected():
    with pytest.raises(ValidationError):
        ItemIn(text="   ")


def test_patch_fields_optional():
    assert TrackerPatch().show_on_profile is None
