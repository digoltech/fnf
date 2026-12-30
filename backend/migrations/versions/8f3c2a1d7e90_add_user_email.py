"""Add email to users.

Revision ID: 8f3c2a1d7e90
Revises: d835a1a3e9d2
"""

import sqlalchemy as sa
from alembic import op

revision = "8f3c2a1d7e90"
down_revision = "d835a1a3e9d2"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("users", sa.Column("email", sa.String(), nullable=True))


def downgrade():
    op.drop_column("users", "email")
