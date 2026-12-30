import pytest
from botocore.exceptions import ClientError

from app.core import storage
from app.core.config import settings

REF = "abcdefghijklmnopqrst"
GOOD = f"https://{REF}.storage.supabase.co/storage/v1/s3"


@pytest.mark.parametrize("bad", ["", "not a url", f'"{GOOD}"', f"{REF}.storage.supabase.co", "https://[oops"])
def test_supabase_endpoint_is_derived(monkeypatch, bad):
    monkeypatch.setattr(settings, "r2_public_url", f"https://{REF}.supabase.co/storage/v1/object/public/ii-media")
    monkeypatch.setattr(settings, "r2_endpoint_url", bad)
    monkeypatch.setattr(settings, "r2_access_key_id", " key ")
    monkeypatch.setattr(settings, "r2_secret_access_key", "secret")
    monkeypatch.setattr(settings, "r2_region", "US East (Ohio)")
    assert storage._endpoint_url() == GOOD
    client = storage.r2()
    assert client.meta.region_name == "auto"


def test_wrong_region_retries_with_auto(monkeypatch):
    monkeypatch.setattr(settings, "r2_endpoint_url", GOOD)
    monkeypatch.setattr(settings, "r2_region", "us-west-1")
    calls = []

    class Fake:
        def put_object(self, **kw):
            region = storage._region(GOOD)
            calls.append(region)
            if region != "auto":
                raise ClientError({"Error": {"Code": "SignatureDoesNotMatch"}}, "PutObject")
            return "ok"

    monkeypatch.setattr(storage, "r2", Fake)
    assert storage._put(Bucket="b", Key="k", Body=b"x") == "ok"
    assert calls == ["us-west-1", "auto"]
