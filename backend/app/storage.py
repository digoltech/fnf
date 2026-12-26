"""Object storage.

Large inputs, outputs and files do not belong in table rows or in Temporal
history (AD-2): a row carries a reference, and the bytes live here.

Two backends sit behind one interface.

``filesystem``
    Development. Writes under ``STORAGE_ROOT``. No container to run and no
    credentials to hold, so the no-Docker path keeps working.

``s3``
    Staging and production, against any S3-compatible service (Cloudflare R2,
    AWS S3, and others). Staging uses this deliberately, so that presigned
    URLs, expiry and CORS are exercised somewhere other than production for the
    first time.

Keeping both implementations honest is the point of the interface. Code that
reaches for an S3 concept the filesystem backend cannot express will fail in
development rather than quietly becoming untestable.
"""

from __future__ import annotations

import hashlib
import hmac
import time
from abc import ABC, abstractmethod
from base64 import urlsafe_b64encode
from dataclasses import dataclass
from pathlib import Path, PurePosixPath
from typing import Literal
from urllib.parse import urlencode

from anyio import to_thread

from app.config import settings

# A presigned URL is a bearer token in a query string. Fifteen minutes is long
# enough for a browser upload on a poor connection and short enough that a URL
# captured in a log or a referrer header is worthless by the time it is read.
DEFAULT_EXPIRY_SECONDS = 900

# Object keys come from user-controlled names. Anything outside this set is
# rejected rather than escaped, because escaping rules differ between the two
# backends and a key that round-trips on one but not the other is a bug waiting
# for production.
_ALLOWED_KEY_CHARS = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_./")


class StorageError(RuntimeError):
    """Raised when storage is misconfigured or an object cannot be reached."""


def validate_key(key: str) -> str:
    """Reject a key before it reaches either backend.

    Path traversal is the obvious case. The subtler ones are a leading slash,
    which S3 accepts as a distinct key and the filesystem treats as absolute,
    and an empty segment, which S3 preserves and the filesystem collapses.
    """
    if not key or len(key) > 1024:
        raise StorageError("Object key must be between 1 and 1024 characters.")
    if key.startswith("/") or key.endswith("/"):
        raise StorageError("Object key must not begin or end with a slash.")
    if ".." in key.split("/") or "" in key.split("/"):
        raise StorageError("Object key must not contain empty or relative path segments.")
    if set(key) - _ALLOWED_KEY_CHARS:
        raise StorageError("Object key contains characters that are not permitted.")
    return key


@dataclass(frozen=True)
class PresignedUpload:
    """What a browser needs to upload one object directly."""

    url: str
    method: Literal["PUT", "POST"]
    headers: dict[str, str]
    expires_at: int


class Storage(ABC):
    """The operations the application is allowed to depend on."""

    @abstractmethod
    async def put(
        self, key: str, data: bytes, content_type: str = "application/octet-stream"
    ) -> None: ...

    @abstractmethod
    async def get(self, key: str) -> bytes: ...

    @abstractmethod
    async def delete(self, key: str) -> None: ...

    @abstractmethod
    async def exists(self, key: str) -> bool: ...

    @abstractmethod
    async def presign_upload(
        self,
        key: str,
        content_type: str = "application/octet-stream",
        expires: int = DEFAULT_EXPIRY_SECONDS,
    ) -> PresignedUpload: ...

    @abstractmethod
    async def presign_download(self, key: str, expires: int = DEFAULT_EXPIRY_SECONDS) -> str: ...

    @abstractmethod
    async def health(self) -> None:
        """Raise StorageError if the backend is unusable. Used by /health."""


# ---------------------------------------------------------------------------
# Shared URL signing
# ---------------------------------------------------------------------------
# The filesystem backend has no signing service of its own, so it signs with the
# application's own key. Kept here, outside the backend class, because the route
# that verifies these tokens lives in the files API and needs the same two
# functions.


def sign_object_token(
    key: str, action: Literal["get", "put"], expires_at: int, secret: bytes
) -> str:
    payload = f"{action}:{key}:{expires_at}".encode()
    return (
        urlsafe_b64encode(hmac.new(secret, payload, hashlib.sha256).digest()).decode().rstrip("=")
    )


def verify_object_token(
    key: str, action: Literal["get", "put"], expires_at: int, token: str, secret: bytes
) -> bool:
    """Constant-time check of a filesystem-backend presigned token.

    Expiry is checked first so an expired token is rejected without comparing
    signatures, and the comparison itself is constant-time so a caller cannot
    discover a valid signature one byte at a time.
    """
    if expires_at < int(time.time()):
        return False
    expected = sign_object_token(key, action, expires_at, secret)
    return hmac.compare_digest(expected, token)


def _signing_secret() -> bytes:
    """The key the filesystem backend signs with.

    Reuses the credential master key when one is set. Development usually has
    none, so it falls back to a value derived from the storage root: stable
    across restarts on one machine, useless anywhere else, and never a
    production path because the filesystem backend is rejected outside
    development by Settings.check_deployed_requirements.
    """
    configured = settings.credential_master_key.get_secret_value()
    if configured:
        return configured.encode()
    try:
        marker = settings.storage_root.resolve()
    except OSError:  # pragma: no cover - resolve() on an unreachable path
        marker = settings.storage_root
    return hashlib.sha256(f"fnf-dev-storage:{marker}".encode()).digest()


# ---------------------------------------------------------------------------
# Filesystem
# ---------------------------------------------------------------------------


class FilesystemStorage(Storage):
    """Development backend. One file per object, under STORAGE_ROOT."""

    def __init__(self, root: Path) -> None:
        self._root = root

    def _path(self, key: str) -> Path:
        path = (self._root / PurePosixPath(validate_key(key))).resolve()
        root = self._root.resolve()
        # validate_key already rejects traversal; this is the belt to its
        # braces, and it also catches a symlink inside the root pointing out.
        if root != path and root not in path.parents:
            raise StorageError("Object key resolves outside the storage root.")
        return path

    async def put(
        self, key: str, data: bytes, content_type: str = "application/octet-stream"
    ) -> None:
        path = self._path(key)

        def write() -> None:
            path.parent.mkdir(parents=True, exist_ok=True)
            # Write to a sibling and rename, so a reader never sees a half
            # written object and a crash mid-write leaves the old one intact.
            temp = path.with_name(f".{path.name}.partial")
            temp.write_bytes(data)
            temp.replace(path)

        await to_thread.run_sync(write)

    async def get(self, key: str) -> bytes:
        path = self._path(key)
        try:
            return await to_thread.run_sync(path.read_bytes)
        except FileNotFoundError as exc:
            raise StorageError(f"No object stored at {key}.") from exc

    async def delete(self, key: str) -> None:
        path = self._path(key)
        await to_thread.run_sync(lambda: path.unlink(missing_ok=True))

    async def exists(self, key: str) -> bool:
        return await to_thread.run_sync(self._path(key).is_file)

    async def presign_upload(
        self,
        key: str,
        content_type: str = "application/octet-stream",
        expires: int = DEFAULT_EXPIRY_SECONDS,
    ) -> PresignedUpload:
        validate_key(key)
        expires_at = int(time.time()) + expires
        query = urlencode(
            {
                "expires": expires_at,
                "signature": sign_object_token(key, "put", expires_at, _signing_secret()),
            }
        )
        return PresignedUpload(
            url=f"{settings.public_base_url}/v1/objects/{key}?{query}",
            method="PUT",
            headers={"Content-Type": content_type},
            expires_at=expires_at,
        )

    async def presign_download(self, key: str, expires: int = DEFAULT_EXPIRY_SECONDS) -> str:
        validate_key(key)
        expires_at = int(time.time()) + expires
        query = urlencode(
            {
                "expires": expires_at,
                "signature": sign_object_token(key, "get", expires_at, _signing_secret()),
            }
        )
        return f"{settings.public_base_url}/v1/objects/{key}?{query}"

    async def health(self) -> None:
        def probe() -> None:
            self._root.mkdir(parents=True, exist_ok=True)
            marker = self._root / ".health"
            marker.write_bytes(b"ok")
            marker.unlink()

        try:
            await to_thread.run_sync(probe)
        except OSError as exc:
            raise StorageError(f"Storage root {self._root} is not writable: {exc}") from exc


# ---------------------------------------------------------------------------
# S3-compatible
# ---------------------------------------------------------------------------


class S3Storage(Storage):
    """Staging and production backend.

    boto3 is synchronous, so every call is handed to a worker thread. Presigning
    does no I/O at all — it is a signature over a URL — but it still goes
    through the same path so that callers cannot come to depend on one of these
    being cheaper than the others.
    """

    def __init__(self) -> None:
        try:
            import boto3
            from botocore.config import Config
        except ImportError as exc:  # pragma: no cover - dependency is declared
            raise StorageError("STORAGE_BACKEND=s3 requires boto3 to be installed.") from exc

        if not settings.storage_endpoint or not settings.storage_bucket:
            raise StorageError("STORAGE_BACKEND=s3 requires STORAGE_ENDPOINT and STORAGE_BUCKET.")

        self._bucket = settings.storage_bucket
        self._client = boto3.client(
            "s3",
            endpoint_url=settings.storage_endpoint,
            region_name=settings.storage_region,
            aws_access_key_id=settings.storage_access_key.get_secret_value(),
            aws_secret_access_key=settings.storage_secret_key.get_secret_value(),
            config=Config(
                # R2 and most S3-compatible services require path addressing;
                # virtual-host style resolves to a hostname that does not exist.
                s3={"addressing_style": "path"},
                signature_version="s3v4",
                retries={"max_attempts": 3, "mode": "standard"},
                connect_timeout=5,
                read_timeout=30,
            ),
        )

    async def put(
        self, key: str, data: bytes, content_type: str = "application/octet-stream"
    ) -> None:
        validate_key(key)
        await to_thread.run_sync(
            lambda: self._client.put_object(
                Bucket=self._bucket, Key=key, Body=data, ContentType=content_type
            )
        )

    async def get(self, key: str) -> bytes:
        validate_key(key)

        def read() -> bytes:
            try:
                return self._client.get_object(Bucket=self._bucket, Key=key)["Body"].read()
            except self._client.exceptions.NoSuchKey as exc:
                raise StorageError(f"No object stored at {key}.") from exc

        return await to_thread.run_sync(read)

    async def delete(self, key: str) -> None:
        validate_key(key)
        await to_thread.run_sync(lambda: self._client.delete_object(Bucket=self._bucket, Key=key))

    async def exists(self, key: str) -> bool:
        validate_key(key)

        def head() -> bool:
            from botocore.exceptions import ClientError

            try:
                self._client.head_object(Bucket=self._bucket, Key=key)
                return True
            except ClientError as exc:
                if exc.response.get("ResponseMetadata", {}).get("HTTPStatusCode") == 404:
                    return False
                raise

        return await to_thread.run_sync(head)

    async def presign_upload(
        self,
        key: str,
        content_type: str = "application/octet-stream",
        expires: int = DEFAULT_EXPIRY_SECONDS,
    ) -> PresignedUpload:
        validate_key(key)
        url = await to_thread.run_sync(
            lambda: self._client.generate_presigned_url(
                "put_object",
                Params={"Bucket": self._bucket, "Key": key, "ContentType": content_type},
                ExpiresIn=expires,
            )
        )
        return PresignedUpload(
            url=url,
            method="PUT",
            # The signature covers Content-Type, so a client that omits it or
            # sends a different one is rejected by the service.
            headers={"Content-Type": content_type},
            expires_at=int(time.time()) + expires,
        )

    async def presign_download(self, key: str, expires: int = DEFAULT_EXPIRY_SECONDS) -> str:
        validate_key(key)
        return await to_thread.run_sync(
            lambda: self._client.generate_presigned_url(
                "get_object", Params={"Bucket": self._bucket, "Key": key}, ExpiresIn=expires
            )
        )

    async def health(self) -> None:
        def probe() -> None:
            from botocore.exceptions import BotoCoreError, ClientError

            try:
                self._client.head_bucket(Bucket=self._bucket)
            except (ClientError, BotoCoreError) as exc:
                raise StorageError(f"Bucket {self._bucket} is not reachable: {exc}") from exc

        await to_thread.run_sync(probe)


# ---------------------------------------------------------------------------
# Selection
# ---------------------------------------------------------------------------

_storage: Storage | None = None


def get_storage() -> Storage:
    """The configured backend, built once per process.

    Built lazily rather than at import, so that a process which never touches
    storage — the orchestrator worker, for one — does not need credentials.
    """
    global _storage
    if _storage is None:
        if settings.storage_backend == "s3":
            _storage = S3Storage()
        else:
            _storage = FilesystemStorage(settings.storage_root)
    return _storage


def reset_storage() -> None:
    """Drop the cached backend. For tests that change configuration."""
    global _storage
    _storage = None


__all__ = [
    "DEFAULT_EXPIRY_SECONDS",
    "FilesystemStorage",
    "PresignedUpload",
    "S3Storage",
    "Storage",
    "StorageError",
    "get_storage",
    "reset_storage",
    "sign_object_token",
    "validate_key",
    "verify_object_token",
]
