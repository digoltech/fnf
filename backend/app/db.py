from sqlalchemy import (
    JSON,
    Column,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    UniqueConstraint,
    create_engine,
)

from app.config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True)
meta = MetaData()
users = Table(
    "users",
    meta,
    Column("id", String, primary_key=True),
    Column("username", String, unique=True, nullable=False),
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
flows = Table(
    "flows",
    meta,
    Column("id", String, primary_key=True),
    owner(),
    Column("graph", JSON, nullable=False),
    Column("revision", Integer, nullable=False),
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
