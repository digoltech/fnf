from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    UniqueConstraint,
    create_engine,
    false,
)

from app.config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True)
meta = MetaData()
users = Table(
    "users",
    meta,
    Column("id", String, primary_key=True),
    Column("username", String, unique=True, nullable=False),
    Column("email", String, nullable=True),
    Column("password", Text, nullable=False),
)


def owner():
    return Column("owner", String, ForeignKey("users.id"), index=True, nullable=False)


sessions = Table(
    "sessions",
    meta,
    Column("digest", String, primary_key=True),
    owner(),
    Column("expires", Integer, nullable=False),
)
organizations = Table(
    "organizations",
    meta,
    Column("id", String, primary_key=True),
    owner(),
    Column("name", String(100), nullable=False),
)
workspaces = Table(
    "workspaces",
    meta,
    Column("id", String, primary_key=True),
    Column("organization_id", String, ForeignKey("organizations.id"), index=True, nullable=False),
    owner(),
    Column("name", String(100), nullable=False),
    Column("personal", Boolean, nullable=False, default=False),
)
memberships = Table(
    "memberships",
    meta,
    Column("id", String, primary_key=True),
    Column("workspace_id", String, ForeignKey("workspaces.id"), index=True, nullable=False),
    Column("user_id", String, ForeignKey("users.id"), index=True, nullable=False),
    Column("role", String(10), nullable=False),
    UniqueConstraint("workspace_id", "user_id"),
)
projects = Table(
    "projects",
    meta,
    Column("id", String, primary_key=True),
    Column("workspace_id", String, ForeignKey("workspaces.id"), index=True, nullable=False),
    owner(),
    Column("name", String(100), nullable=False),
    Column("is_default", Boolean, nullable=False, default=False, server_default=false()),
    UniqueConstraint("workspace_id", "name"),
)
invitations = Table(
    "invitations",
    meta,
    Column("id", String, primary_key=True),
    Column("workspace_id", String, ForeignKey("workspaces.id"), index=True, nullable=False),
    owner(),
    Column("username", String(40), nullable=False),
    Column("role", String(10), nullable=False),
    Column("state", String(12), nullable=False),
    Column("expires", Integer, nullable=False),
)
flows = Table(
    "flows",
    meta,
    Column("id", String, primary_key=True),
    owner(),
    Column("project_id", String, ForeignKey("projects.id"), index=True, nullable=False),
    Column("graph", JSON, nullable=False),
    Column("revision", Integer, nullable=False),
    Column("archived", Boolean, nullable=False, default=False, server_default=false()),
)
versions = Table(
    "versions",
    meta,
    Column("id", String, primary_key=True),
    owner(),
    Column("flow", String, ForeignKey("flows.id"), nullable=False),
    Column("revision", Integer, nullable=False),
    Column("graph", JSON, nullable=False),
    UniqueConstraint("flow", "revision"),
)
runs = Table(
    "runs",
    meta,
    Column("id", String, primary_key=True),
    owner(),
    Column("version", String, ForeignKey("versions.id"), nullable=False),
    Column("created", String, nullable=False),
    Column("result", JSON, nullable=False),
)
