"""Introduce organizations, workspaces and scoped projects.

Revision ID: d835a1a3e9d2
Revises: cb6f5329e8a0
"""

from uuid import uuid4

import sqlalchemy as sa
from alembic import op

revision = "d835a1a3e9d2"
down_revision = "cb6f5329e8a0"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "organizations",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("owner", sa.String(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
    )
    op.create_index("ix_organizations_owner", "organizations", ["owner"])
    op.create_table(
        "workspaces",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column(
            "organization_id", sa.String(), sa.ForeignKey("organizations.id"), nullable=False
        ),
        sa.Column("owner", sa.String(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("personal", sa.Boolean(), nullable=False),
    )
    op.create_index("ix_workspaces_owner", "workspaces", ["owner"])
    op.create_index("ix_workspaces_organization_id", "workspaces", ["organization_id"])
    op.create_table(
        "memberships",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("workspace_id", sa.String(), sa.ForeignKey("workspaces.id"), nullable=False),
        sa.Column("user_id", sa.String(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("role", sa.String(10), nullable=False),
        sa.UniqueConstraint("workspace_id", "user_id"),
    )
    op.create_index("ix_memberships_workspace_id", "memberships", ["workspace_id"])
    op.create_index("ix_memberships_user_id", "memberships", ["user_id"])
    op.create_table(
        "projects",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("workspace_id", sa.String(), sa.ForeignKey("workspaces.id"), nullable=False),
        sa.Column("owner", sa.String(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.UniqueConstraint("workspace_id", "name"),
        sa.Column("is_default", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.create_index("ix_projects_workspace_id", "projects", ["workspace_id"])
    op.create_index("ix_projects_owner", "projects", ["owner"])
    op.create_table(
        "invitations",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("workspace_id", sa.String(), sa.ForeignKey("workspaces.id"), nullable=False),
        sa.Column("owner", sa.String(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("username", sa.String(40), nullable=False),
        sa.Column("role", sa.String(10), nullable=False),
        sa.Column("state", sa.String(12), nullable=False),
        sa.Column("expires", sa.Integer(), nullable=False),
    )
    op.create_index("ix_invitations_workspace_id", "invitations", ["workspace_id"])
    op.create_index("ix_invitations_owner", "invitations", ["owner"])
    with op.batch_alter_table("flows") as batch:
        batch.add_column(sa.Column("project_id", sa.String(), nullable=True))
        batch.add_column(
            sa.Column("archived", sa.Boolean(), nullable=False, server_default=sa.false())
        )
        batch.create_foreign_key("fk_flows_project", "projects", ["project_id"], ["id"])
        batch.create_index("ix_flows_project_id", ["project_id"])

    db = op.get_bind()
    for user_id, username in db.execute(sa.text("SELECT id, username FROM users")).fetchall():
        organization_id, workspace_id, project_id, member_id = (str(uuid4()) for _ in range(4))
        values = dict(
            uid=user_id,
            name=f"{username}'s workspace",
            oid=organization_id,
            wid=workspace_id,
            pid=project_id,
            mid=member_id,
        )
        db.execute(
            sa.text("INSERT INTO organizations (id, owner, name) VALUES (:oid, :uid, :name)"),
            values,
        )
        db.execute(
            sa.text(
                "INSERT INTO workspaces (id, organization_id, owner, name, personal) "
                "VALUES (:wid, :oid, :uid, :name, :personal)"
            ),
            {**values, "personal": True},
        )
        db.execute(
            sa.text(
                "INSERT INTO memberships (id, workspace_id, user_id, role) "
                "VALUES (:mid, :wid, :uid, 'owner')"
            ),
            values,
        )
        db.execute(
            sa.text(
                "INSERT INTO projects (id, workspace_id, owner, name, is_default) "
                "VALUES (:pid, :wid, :uid, 'General', :is_default)"
            ),
            {**values, "is_default": True},
        )
        db.execute(sa.text("UPDATE flows SET project_id = :pid WHERE owner = :uid"), values)

    with op.batch_alter_table("flows") as batch:
        batch.alter_column("project_id", existing_type=sa.String(), nullable=False)


def downgrade():
    with op.batch_alter_table("flows") as batch:
        batch.drop_index("ix_flows_project_id")
        batch.drop_constraint("fk_flows_project", type_="foreignkey")
        batch.drop_column("project_id")
        batch.drop_column("archived")
    for table in ("invitations", "projects", "memberships", "workspaces", "organizations"):
        op.drop_table(table)
