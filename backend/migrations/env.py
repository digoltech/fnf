"""Alembic environment.

Migrations connect as the *owner* role, not the role the application uses. The
application role deliberately cannot create or drop objects, and cannot bypass
row-level security, so it fails closed when a tenant policy is missing. That
guarantee only holds if migrations use a different connection, which is what
MIGRATION_DATABASE_URL is for. See infra/postgres/02-roles.sh.

MIGRATION_DATABASE_URL falls back to DATABASE_URL when unset, which keeps
single-role setups and the test suite working unchanged.
"""

from alembic import context
from sqlalchemy import create_engine

from app.config import settings
from app.db import meta

engine = create_engine(settings.migration_url, pool_pre_ping=True)

with engine.connect() as conn:
    context.configure(
        connection=conn,
        target_metadata=meta,
        # Detect a column whose type changed, which autogenerate otherwise
        # misses and which then diverges silently between environments.
        compare_type=True,
        compare_server_default=True,
    )
    with context.begin_transaction():
        context.run_migrations()

engine.dispose()
