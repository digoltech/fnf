"""Tests for the Phase 1 infrastructure code.

Three things are worth testing here, and they are the three that fail quietly
rather than loudly:

* object-key validation, because a key that round-trips on the filesystem but
  not on S3 is a bug that only appears in production;
* presigned-token signing, because an expiry that is not checked, or a
  comparison that is not constant-time, is a silent authorisation hole;
* the health report's shape, because the compose healthcheck and the deploy
  script both parse it, and a renamed field breaks a deploy rather than a test.
"""

from __future__ import annotations

import time

import pytest

from app.storage import (
    FilesystemStorage,
    StorageError,
    sign_object_token,
    validate_key,
    verify_object_token,
)

SECRET = b"a" * 32


# ---------------------------------------------------------------------------
# Object keys
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    "key",
    [
        "runs/01HQ/input.json",
        "a",
        "workspace-1/step_attempts/2026-12-26/payload.bin",
    ],
)
def test_valid_keys_are_accepted(key: str):
    assert validate_key(key) == key


@pytest.mark.parametrize(
    ("key", "reason"),
    [
        ("", "empty"),
        ("/leading", "a leading slash is absolute on disk and a distinct key on S3"),
        ("trailing/", "a trailing slash is a prefix, not an object"),
        ("../escape", "path traversal"),
        ("runs/../../etc/passwd", "path traversal mid-key"),
        ("double//slash", "S3 preserves the empty segment, the filesystem collapses it"),
        ("spaces are out", "signing and URL encoding differ between backends"),
        ("semi;colon", "not in the permitted character set"),
        ("a" * 1025, "over the 1024-character limit"),
    ],
)
def test_invalid_keys_are_rejected(key: str, reason: str):
    with pytest.raises(StorageError):
        validate_key(key)


# ---------------------------------------------------------------------------
# Presigned tokens
# ---------------------------------------------------------------------------


def test_token_round_trips():
    expires_at = int(time.time()) + 300
    token = sign_object_token("runs/a.json", "get", expires_at, SECRET)
    assert verify_object_token("runs/a.json", "get", expires_at, token, SECRET)


def test_expired_token_is_rejected():
    expires_at = int(time.time()) - 1
    token = sign_object_token("runs/a.json", "get", expires_at, SECRET)
    assert not verify_object_token("runs/a.json", "get", expires_at, token, SECRET)


def test_token_is_bound_to_key_action_and_expiry():
    """A token must not be reusable for a different object, verb or lifetime.

    Each of these is a real attack if the signature omits that field: a
    download token that also uploads, a token for one tenant's object replayed
    against another's, or an expiry a client can simply extend.
    """
    expires_at = int(time.time()) + 300
    token = sign_object_token("runs/a.json", "get", expires_at, SECRET)

    assert not verify_object_token("runs/b.json", "get", expires_at, token, SECRET)
    assert not verify_object_token("runs/a.json", "put", expires_at, token, SECRET)
    assert not verify_object_token("runs/a.json", "get", expires_at + 1, token, SECRET)
    assert not verify_object_token("runs/a.json", "get", expires_at, token, b"b" * 32)


# ---------------------------------------------------------------------------
# Filesystem backend
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_filesystem_round_trip(tmp_path):
    storage = FilesystemStorage(tmp_path)

    assert not await storage.exists("runs/a.json")
    await storage.put("runs/a.json", b'{"ok":true}', "application/json")
    assert await storage.exists("runs/a.json")
    assert await storage.get("runs/a.json") == b'{"ok":true}'

    await storage.delete("runs/a.json")
    assert not await storage.exists("runs/a.json")


@pytest.mark.asyncio
async def test_filesystem_overwrite_is_atomic(tmp_path):
    """A rewritten object is never observed half-written.

    put() writes to a sibling and renames. The visible evidence is that no
    partial file survives a completed write.
    """
    storage = FilesystemStorage(tmp_path)
    await storage.put("a.bin", b"first")
    await storage.put("a.bin", b"second-and-longer")

    assert await storage.get("a.bin") == b"second-and-longer"
    assert list(tmp_path.glob("**/*.partial")) == []


@pytest.mark.asyncio
async def test_filesystem_missing_object_raises_storage_error(tmp_path):
    with pytest.raises(StorageError):
        await FilesystemStorage(tmp_path).get("absent.json")


@pytest.mark.asyncio
async def test_filesystem_rejects_traversal(tmp_path):
    with pytest.raises(StorageError):
        await FilesystemStorage(tmp_path).put("../outside.json", b"x")


@pytest.mark.asyncio
async def test_filesystem_health_reports_unwritable_root(tmp_path):
    """Health must fail when the root cannot be written, not when it is absent.

    A missing directory is ordinary on first start and is created; a file where
    the directory should be is a misconfiguration and must surface.
    """
    await FilesystemStorage(tmp_path / "created-on-demand").health()

    blocked = tmp_path / "a-file"
    blocked.write_bytes(b"not a directory")
    with pytest.raises(StorageError):
        await FilesystemStorage(blocked).health()


# ---------------------------------------------------------------------------
# Health report
# ---------------------------------------------------------------------------


def test_health_reports_every_component(client):
    """The compose healthcheck and scripts/deploy.sh both parse this body."""
    body = client.get("/health").json()

    assert body["ok"] is True
    assert set(body) >= {"ok", "environment", "runtime", "degraded", "components"}
    assert set(body["components"]) == {"database", "redis", "temporal", "storage"}

    for name, component in body["components"].items():
        assert isinstance(component["ok"], bool), name
        assert isinstance(component["required"], bool), name

    # The test environment runs inline with no Redis, so both are reported as
    # skipped rather than failed, and neither is required.
    assert body["components"]["redis"]["skipped"] is True
    assert body["components"]["temporal"]["skipped"] is True
    assert body["components"]["database"]["required"] is True
    assert body["degraded"] == []


def test_health_sets_a_request_id_header(client):
    """Every response carries the id its log lines are joined by."""
    assert client.get("/health").headers["x-request-id"]


def test_supplied_request_id_is_echoed(client):
    response = client.get("/health", headers={"X-Request-ID": "trace-abc_123"})
    assert response.headers["x-request-id"] == "trace-abc_123"


def test_hostile_request_id_is_replaced(client):
    """An unsanitised id reaches every downstream log, so it is a log-injection
    vector. A value outside the permitted character set is discarded."""
    hostile = 'evil" injected=1\nfake.event'
    response = client.get("/health", headers={"X-Request-ID": hostile})
    assert response.headers["x-request-id"] != hostile
    assert response.headers["x-request-id"].isalnum()
