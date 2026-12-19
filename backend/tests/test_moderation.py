from app.services.moderation import _flatten, blocklist_hit, changed_only


def hit(text):
    return blocklist_hit(_flatten({"bio": text}))


def test_phone_blocked():
    assert hit("call 555 123 4567 now") == "contact_info"


def test_email_blocked():
    assert hit("mail me at kid@example.com") == "contact_info"


def test_off_platform_blocked():
    assert hit("dm me on snap") == "off_platform"


def test_normal_text_passes():
    assert hit("I run a teen poetry zine, published monthly since 2024") is None


def test_years_are_not_phone_numbers():
    assert hit("Published the 2022 and 2023 editions") is None


def test_changed_only_skips_unchanged_and_none():
    assert changed_only({"a": "x", "b": None, "c": "same"}, {"c": "same"}) == {"a": "x"}


def test_flatten_drops_empty_text():
    assert _flatten({"a": "  ", "b": ["hi", ""], "c": None}) == [("b", "hi")]
