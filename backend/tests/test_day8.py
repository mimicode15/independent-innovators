import pytest

from app.core.web import allow
from app.services.moderation import _flatten, blocklist_hit


@pytest.mark.parametrize(
    "url",
    [
        "https://wa.me/15551234567",
        "https://t.me/someone",
        "https://chat.whatsapp.com/abc",
        "https://discord.gg/abc",
    ],
)
def test_chat_links_blocked(url):
    assert blocklist_hit(_flatten({"link addresses": [url]})) == "off_platform"


def test_chat_link_blocked_in_post_text():
    assert blocklist_hit(_flatten({"post": "join at t.me/me"})) == "off_platform"


@pytest.mark.parametrize(
    "url",
    [
        "https://about.me/joy",
        "https://docs.google.com/forms/d/1234567890123",
        "https://instagram.com/myzine",
    ],
)
def test_normal_links_pass(url):
    assert blocklist_hit(_flatten({"link addresses": [url]})) is None


def test_rate_limit():
    assert allow("k", 2)
    assert allow("k", 2)
    assert not allow("k", 2)
