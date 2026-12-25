#!/usr/bin/env python3
"""Validate a .env file against the environment contract.

Run before the first start, and in CI against .env.example:

    python scripts/check-env.py                      # checks ./.env for development
    python scripts/check-env.py --env production     # checks ./.env for production
    python scripts/check-env.py --file .env.example --allow-placeholders

Why this exists: a missing variable in Compose surfaces as a container that
restarts with an interpolation error, and a *placeholder* variable does not
surface at all — the stack starts, Postgres initialises with the literal
password REPLACE_ME, and nobody notices until it matters. This fails loudly
instead, before anything is created.

The contract below is the source of truth. The script also checks that
.env.example mentions every variable it declares, so the two cannot drift
apart without CI saying so.

Exit codes: 0 valid, 1 invalid, 2 the file could not be read.
"""

from __future__ import annotations

import argparse
import base64
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

REPO_ROOT = Path(__file__).resolve().parent.parent

# Any value containing one of these is unset in spirit, whatever it looks like.
PLACEHOLDER_MARKERS = ("REPLACE_ME", "CHANGE_ME", "changeme", "your-", "<", "example.com")

Stack = str
DEVELOPMENT: Stack = "development"
STAGING: Stack = "staging"
PRODUCTION: Stack = "production"


# ---------------------------------------------------------------------------
# Validators
# ---------------------------------------------------------------------------


def min_length(length: int) -> Callable[[str], str | None]:
    def check(value: str) -> str | None:
        if len(value) < length:
            return f"must be at least {length} characters (got {len(value)})"
        return None

    return check


def is_hostname(value: str) -> str | None:
    if not re.fullmatch(r"[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+", value, re.I):
        return "must be a bare hostname, with no scheme, port or path"
    return None


def is_email(value: str) -> str | None:
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
        return "must be an email address"
    return None


def is_https_url(value: str) -> str | None:
    if not value.startswith("https://"):
        return "must be an https:// URL"
    return None


def is_base64_32_bytes(value: str) -> str | None:
    try:
        raw = base64.b64decode(value, validate=True)
    except Exception:
        return "must be valid base64"
    if len(raw) != 32:
        return f"must decode to exactly 32 bytes (got {len(raw)})"
    return None


# ---------------------------------------------------------------------------
# The contract
# ---------------------------------------------------------------------------


@dataclass(frozen=True)
class Variable:
    name: str
    stacks: tuple[Stack, ...]
    why: str
    validate: Callable[[str], str | None] | None = None
    secret: bool = False

    def required_for(self, stack: Stack) -> bool:
        return stack in self.stacks


CONTRACT: tuple[Variable, ...] = (
    Variable(
        "POSTGRES_PASSWORD",
        (DEVELOPMENT, STAGING, PRODUCTION),
        "owner role; Alembic migrates as this and it is read only on first volume init",
        min_length(16),
        secret=True,
    ),
    Variable(
        "APP_DB_PASSWORD",
        (DEVELOPMENT, STAGING, PRODUCTION),
        "restricted application role, which cannot bypass row-level security",
        min_length(16),
        secret=True,
    ),
    Variable(
        "PUBLIC_HOSTNAME",
        (STAGING, PRODUCTION),
        "the hostname Caddy serves and obtains a certificate for",
        is_hostname,
    ),
    Variable(
        "ACME_EMAIL",
        (STAGING, PRODUCTION),
        "where Let's Encrypt sends expiry warnings",
        is_email,
    ),
    Variable(
        "STORAGE_ENDPOINT",
        (STAGING, PRODUCTION),
        "S3-compatible endpoint; development writes to the filesystem instead",
        is_https_url,
    ),
    Variable(
        "STORAGE_BUCKET",
        (STAGING, PRODUCTION),
        "bucket holding large inputs, outputs and files",
    ),
    Variable(
        "STORAGE_ACCESS_KEY",
        (STAGING, PRODUCTION),
        "object storage credential",
        secret=True,
    ),
    Variable(
        "STORAGE_SECRET_KEY",
        (STAGING, PRODUCTION),
        "object storage credential",
        min_length(16),
        secret=True,
    ),
    Variable(
        "CREDENTIAL_MASTER_KEY",
        (STAGING, PRODUCTION),
        "wraps per-connection data keys; losing it makes stored credentials unrecoverable",
        is_base64_32_bytes,
        secret=True,
    ),
)


# ---------------------------------------------------------------------------
# Parsing
# ---------------------------------------------------------------------------


def parse_env_file(path: Path) -> dict[str, str]:
    """Read KEY=VALUE pairs the way Compose does.

    Deliberately not python-dotenv: this script must run before dependencies
    are installed, which is exactly when a bad .env is cheapest to catch.
    """
    values: dict[str, str] = {}
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip()
        # Compose strips one layer of matching quotes.
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        values[key] = value
    return values


def looks_like_placeholder(value: str) -> bool:
    return any(marker in value for marker in PLACEHOLDER_MARKERS)


def mask(variable: Variable, value: str) -> str:
    if not variable.secret:
        return value
    return f"<{len(value)} characters>" if value else "<empty>"


# ---------------------------------------------------------------------------
# Checks
# ---------------------------------------------------------------------------


def check_contract_matches_example() -> list[str]:
    """Every declared variable must appear in .env.example.

    Without this, a variable added to the contract is enforced before anyone is
    told it exists, and a variable dropped from the contract lingers in the
    example forever.
    """
    example = REPO_ROOT / ".env.example"
    if not example.is_file():
        return [".env.example is missing from the repository root."]
    text = example.read_text(encoding="utf-8")
    return [
        f"{variable.name} is in the contract but not mentioned in .env.example."
        for variable in CONTRACT
        if variable.name not in text
    ]


def check_values(values: dict[str, str], stack: Stack, allow_placeholders: bool) -> tuple[list[str], list[str]]:
    problems: list[str] = []
    notes: list[str] = []

    for variable in CONTRACT:
        value = values.get(variable.name, "")
        required = variable.required_for(stack)

        if not value:
            if required:
                problems.append(f"{variable.name} is missing or empty — {variable.why}.")
            else:
                notes.append(f"{variable.name} is unset, which is expected for {stack}.")
            continue

        if looks_like_placeholder(value):
            message = f"{variable.name} still holds a placeholder value — {variable.why}."
            if allow_placeholders:
                notes.append(message)
            elif required:
                problems.append(message)
            else:
                notes.append(message)
            continue

        if variable.validate is not None:
            failure = variable.validate(value)
            if failure:
                detail = f"{variable.name} {failure}. Value: {mask(variable, value)}"
                (problems if required else notes).append(detail)

    # Two roles that share a password are one role with extra steps: the
    # restricted application role exists precisely so that a leaked application
    # credential is not the owner credential.
    owner = values.get("POSTGRES_PASSWORD", "")
    app = values.get("APP_DB_PASSWORD", "")
    if owner and app and owner == app and not looks_like_placeholder(owner):
        problems.append(
            "POSTGRES_PASSWORD and APP_DB_PASSWORD are identical. The restricted "
            "application role exists so that a leaked application credential is not "
            "the database owner's credential; give them different values."
        )

    unknown = sorted(set(values) - {v.name for v in CONTRACT})
    if unknown:
        notes.append(f"Not part of the contract, and ignored here: {', '.join(unknown)}.")

    return problems, notes


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--file", default=".env", help="Env file to check. Default: .env")
    parser.add_argument(
        "--env",
        dest="stack",
        choices=(DEVELOPMENT, STAGING, PRODUCTION),
        default=DEVELOPMENT,
        help="Which stack the file is for. Default: development",
    )
    parser.add_argument(
        "--allow-placeholders",
        action="store_true",
        help="Report placeholder values as notes rather than failures. Used by CI against .env.example.",
    )
    args = parser.parse_args()

    path = Path(args.file)
    if not path.is_absolute():
        path = REPO_ROOT / path

    if not path.is_file():
        print(f"error: {path} does not exist.", file=sys.stderr)
        print("Copy .env.example to .env and fill it in.", file=sys.stderr)
        return 2

    drift = check_contract_matches_example()
    problems, notes = check_values(parse_env_file(path), args.stack, args.allow_placeholders)
    problems = drift + problems

    print(f"Checking {path.relative_to(REPO_ROOT) if path.is_relative_to(REPO_ROOT) else path} "
          f"for the {args.stack} stack.")

    for note in notes:
        print(f"  note:  {note}")
    for problem in problems:
        print(f"  ERROR: {problem}")

    if problems:
        print(f"\n{len(problems)} problem(s). Compare your file against .env.example.")
        return 1

    print("\nEnvironment contract satisfied.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
