"""Application settings.

Every value here is supplied by the environment and documented in
`.env.example`, which `scripts/check-env.py` validates. Nothing in this module
reads a file other than `.env`, and nothing in it has a production-safe default
that would let a missing variable pass unnoticed: where a wrong default would be
dangerous, the accessor raises instead.
"""

from functools import cached_property
from pathlib import Path
from typing import Literal

from pydantic import SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

Environment = Literal["development", "staging", "production"]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Which stack this process belongs to. Used to decide whether a missing
    # production-only setting is an error or an expected development default.
    app_env: Environment = "development"

    # --- Database ----------------------------------------------------------
    # The application connects as a restricted role with no ability to create
    # objects and no ability to bypass row-level security.
    database_url: str = "sqlite:///./fnf.db"

    # Alembic connects as the owner role instead, because migrations create and
    # drop tables. Empty falls back to database_url, which is correct for the
    # single-role development setups that predate the split.
    migration_database_url: str = ""

    # --- Execution ----------------------------------------------------------
    runtime: Literal["inline", "temporal"] = "inline"
    temporal_address: str = "localhost:7233"
    temporal_namespace: str = "default"

    redis_url: str = ""

    # --- Object storage -----------------------------------------------------
    # Large inputs, outputs and files do not belong in table rows or in workflow
    # history (AD-2). Development writes to a local directory; staging and
    # production use real S3-compatible storage so that presigned URLs, expiry
    # and CORS are exercised before they reach customers.
    storage_backend: Literal["filesystem", "s3"] = "filesystem"
    storage_root: Path = Path("./.storage")
    storage_endpoint: str = ""
    storage_bucket: str = ""
    storage_region: str = "auto"
    storage_access_key: SecretStr = SecretStr("")
    storage_secret_key: SecretStr = SecretStr("")

    # --- Credentials --------------------------------------------------------
    # Wraps the per-connection data keys that encrypt stored provider secrets
    # (AD-7). Base64-encoded 32 bytes. Unset is tolerated until a connection is
    # actually created, which is Phase 4.
    credential_master_key: SecretStr = SecretStr("")

    # --- Web ----------------------------------------------------------------
    secure_cookie: bool = False
    public_base_url: str = ""

    # --- Logging ------------------------------------------------------------
    # Human-readable in a terminal, structured everywhere a log collector reads
    # it.
    log_format: Literal["console", "json"] = "console"
    log_level: Literal["debug", "info", "warning", "error"] = "info"

    # --- AI provider --------------------------------------------------------
    # Empty model means offline: the draft assistant returns a fixed template
    # rather than calling a provider.
    ai_model: str = ""
    ai_url: str = "http://localhost:4000/v1"
    ai_key: SecretStr = SecretStr("")

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    @cached_property
    def migration_url(self) -> str:
        """The URL Alembic migrates with: the owner role, or the app role if no
        separate owner is configured."""
        return self.migration_database_url or self.database_url

    @model_validator(mode="after")
    def check_deployed_requirements(self):
        """Fail at startup, not at first use.

        A staging or production process that starts with development defaults
        looks healthy and then loses data or leaks across tenants. These are the
        settings where a default is never the right answer off a developer's
        machine.
        """
        if self.app_env == "development":
            return self

        missing: list[str] = []
        if self.database_url.startswith("sqlite"):
            missing.append("DATABASE_URL (SQLite cannot enforce row-level security)")
        if not self.migration_database_url:
            missing.append("MIGRATION_DATABASE_URL")
        if self.storage_backend != "s3":
            missing.append("STORAGE_BACKEND (must be s3 outside development)")
        if self.storage_backend == "s3":
            for name, value in (
                ("STORAGE_ENDPOINT", self.storage_endpoint),
                ("STORAGE_BUCKET", self.storage_bucket),
                ("STORAGE_ACCESS_KEY", self.storage_access_key.get_secret_value()),
                ("STORAGE_SECRET_KEY", self.storage_secret_key.get_secret_value()),
            ):
                if not value:
                    missing.append(name)
        if not self.secure_cookie:
            missing.append("SECURE_COOKIE (must be true where TLS terminates)")

        if missing:
            raise ValueError(
                f"APP_ENV={self.app_env} requires: {', '.join(missing)}. "
                "Compare .env against .env.example, or run python scripts/check-env.py."
            )
        return self


settings = Settings()
