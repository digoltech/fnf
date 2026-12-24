"""Workspace and project membership boundaries for the application."""

import time
from typing import Annotated, Literal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field, field_validator
from sqlalchemy import and_, delete, insert, select, update
from sqlalchemy.engine import Connection
from sqlalchemy.exc import IntegrityError

from app.auth import User
from app.db import engine, invitations, memberships, organizations, projects, users, workspaces
from app.engine.schema import Model

router = APIRouter(prefix="/v1", tags=["Workspaces"])
MemberRole = Literal["editor", "viewer"]
WRITE_ROLES = {"owner", "editor"}


class Name(Model):
    name: str = Field(min_length=1, max_length=100)

    @field_validator("name")
    @classmethod
    def normalize(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Enter a name.")
        return value.strip()


class Invite(Model):
    username: str = Field(pattern=r"^[a-zA-Z0-9_-]{3,40}$")
    role: MemberRole = "editor"


class RoleEdit(Model):
    role: MemberRole


def provision(db: Connection, user_id: str, name: str, *, personal: bool = False) -> dict:
    """Create an organization, its first workspace and project in one transaction."""
    organization_id = str(uuid4())
    workspace_id = str(uuid4())
    project_id = str(uuid4())
    db.execute(insert(organizations).values(id=organization_id, owner=user_id, name=name))
    db.execute(
        insert(workspaces).values(
            id=workspace_id,
            organization_id=organization_id,
            owner=user_id,
            name=name,
            personal=personal,
        )
    )
    db.execute(
        insert(memberships).values(
            id=str(uuid4()), workspace_id=workspace_id, user_id=user_id, role="owner"
        )
    )
    db.execute(
        insert(projects).values(
            id=project_id, workspace_id=workspace_id, owner=user_id, name="General", is_default=True
        )
    )
    return dict(
        id=workspace_id,
        organization_id=organization_id,
        name=name,
        personal=personal,
        role="owner",
        projects=[dict(id=project_id, name="General", workspace_id=workspace_id)],
    )


def workspace_member(db: Connection, user_id: str, workspace_id: str, *, owner_only: bool = False):
    row = (
        db.execute(
            select(memberships).where(
                memberships.c.workspace_id == workspace_id, memberships.c.user_id == user_id
            )
        )
        .mappings()
        .first()
    )
    if not row:
        raise HTTPException(404, "Workspace not found.")
    if owner_only and row["role"] != "owner":
        raise HTTPException(403, "Only a workspace owner can make this change.")
    return row


def get_project(db: Connection, user_id: str, project_id: str | None = None) -> dict:
    query = (
        select(projects, memberships.c.role)
        .join(memberships, memberships.c.workspace_id == projects.c.workspace_id)
        .where(memberships.c.user_id == user_id)
    )
    if project_id:
        query = query.where(projects.c.id == project_id)
    else:
        query = (
            query.join(workspaces, workspaces.c.id == projects.c.workspace_id)
            .where(workspaces.c.personal.is_(True), workspaces.c.owner == user_id)
            .order_by(projects.c.is_default.desc(), projects.c.name)
        )
    row = db.execute(query).mappings().first()
    if not row:
        raise HTTPException(404, "Project not found.")
    return dict(row)


def active_project(request: Request, user: User) -> dict:
    with engine.connect() as db:
        return get_project(db, user["id"], request.headers.get("x-fnf-project"))


def editable_project(project: Annotated[dict, Depends(active_project)]) -> dict:
    if project["role"] not in WRITE_ROLES:
        raise HTTPException(403, "This project is read-only for your role.")
    return project


Project = Annotated[dict, Depends(active_project)]
EditableProject = Annotated[dict, Depends(editable_project)]


@router.get("/workspaces")
def list_workspaces(user: User):
    with engine.connect() as db:
        rows = (
            db.execute(
                select(workspaces, memberships.c.role)
                .join(memberships)
                .where(memberships.c.user_id == user["id"])
                .order_by(workspaces.c.personal.desc(), workspaces.c.name)
            )
            .mappings()
            .all()
        )
        result = []
        for row in rows:
            items = (
                db.execute(
                    select(projects.c.id, projects.c.name, projects.c.workspace_id)
                    .where(projects.c.workspace_id == row["id"])
                    .order_by(projects.c.is_default.desc(), projects.c.name)
                )
                .mappings()
                .all()
            )
            result.append({**dict(row), "projects": [dict(item) for item in items]})
    return result


@router.post("/workspaces", status_code=201)
def create_workspace(body: Name, user: User):
    with engine.begin() as db:
        return provision(db, user["id"], body.name)


@router.patch("/workspaces/{workspace_id}")
def rename_workspace(workspace_id: str, body: Name, user: User):
    with engine.begin() as db:
        workspace_member(db, user["id"], workspace_id, owner_only=True)
        db.execute(update(workspaces).where(workspaces.c.id == workspace_id).values(name=body.name))
    return {"id": workspace_id, "name": body.name}


@router.get("/workspaces/{workspace_id}/projects")
def list_projects(workspace_id: str, user: User):
    with engine.connect() as db:
        workspace_member(db, user["id"], workspace_id)
        return [
            dict(row)
            for row in db.execute(
                select(projects)
                .where(projects.c.workspace_id == workspace_id)
                .order_by(projects.c.name)
            ).mappings()
        ]


@router.post("/workspaces/{workspace_id}/projects", status_code=201)
def create_project(workspace_id: str, body: Name, user: User):
    item = dict(id=str(uuid4()), workspace_id=workspace_id, owner=user["id"], name=body.name)
    try:
        with engine.begin() as db:
            workspace_member(db, user["id"], workspace_id, owner_only=True)
            db.execute(insert(projects).values(**item))
    except IntegrityError:
        raise HTTPException(409, "A project with that name already exists.")
    return item


@router.patch("/workspaces/{workspace_id}/projects/{project_id}")
def rename_project(workspace_id: str, project_id: str, body: Name, user: User):
    try:
        with engine.begin() as db:
            workspace_member(db, user["id"], workspace_id, owner_only=True)
            row = (
                db.execute(
                    update(projects)
                    .where(projects.c.id == project_id, projects.c.workspace_id == workspace_id)
                    .values(name=body.name)
                    .returning(projects)
                )
                .mappings()
                .first()
            )
            if not row:
                raise HTTPException(404, "Project not found.")
    except IntegrityError:
        raise HTTPException(409, "A project with that name already exists.")
    return dict(row)


@router.get("/workspaces/{workspace_id}/memberships")
def list_members(workspace_id: str, user: User):
    with engine.connect() as db:
        workspace_member(db, user["id"], workspace_id)
        return [
            dict(row)
            for row in db.execute(
                select(
                    memberships.c.id, memberships.c.user_id, memberships.c.role, users.c.username
                )
                .join(users, users.c.id == memberships.c.user_id)
                .where(memberships.c.workspace_id == workspace_id)
                .order_by(users.c.username)
            ).mappings()
        ]


@router.patch("/workspaces/{workspace_id}/memberships/{membership_id}")
def change_role(workspace_id: str, membership_id: str, body: RoleEdit, user: User):
    with engine.begin() as db:
        workspace_member(db, user["id"], workspace_id, owner_only=True)
        row = (
            db.execute(
                update(memberships)
                .where(
                    memberships.c.id == membership_id,
                    memberships.c.workspace_id == workspace_id,
                    memberships.c.role != "owner",
                )
                .values(role=body.role)
                .returning(memberships)
            )
            .mappings()
            .first()
        )
        if not row:
            raise HTTPException(404, "Editable membership not found.")
    return dict(row)


@router.delete("/workspaces/{workspace_id}/memberships/{membership_id}")
def revoke_member(workspace_id: str, membership_id: str, user: User):
    with engine.begin() as db:
        workspace_member(db, user["id"], workspace_id, owner_only=True)
        removed = db.execute(
            delete(memberships)
            .where(
                memberships.c.id == membership_id,
                memberships.c.workspace_id == workspace_id,
                memberships.c.role != "owner",
            )
            .returning(memberships.c.id)
        ).scalar_one_or_none()
        if not removed:
            raise HTTPException(404, "Revocable membership not found.")
    return {"ok": True}


@router.get("/workspaces/{workspace_id}/invitations")
def list_invitations(workspace_id: str, user: User):
    with engine.connect() as db:
        workspace_member(db, user["id"], workspace_id, owner_only=True)
        return [
            dict(row)
            for row in db.execute(
                select(invitations).where(invitations.c.workspace_id == workspace_id)
            ).mappings()
        ]


@router.post("/workspaces/{workspace_id}/invitations", status_code=201)
def invite_member(workspace_id: str, body: Invite, user: User):
    username = body.username.lower()
    with engine.begin() as db:
        workspace_member(db, user["id"], workspace_id, owner_only=True)
        membership_id = db.scalar(
            select(memberships.c.id)
            .join(users)
            .where(memberships.c.workspace_id == workspace_id, users.c.username == username)
        )
        if membership_id:
            raise HTTPException(409, "This user is already a member.")
        existing = (
            db.execute(
                select(invitations).where(
                    invitations.c.workspace_id == workspace_id,
                    invitations.c.username == username,
                    invitations.c.state == "pending",
                    invitations.c.expires > int(time.time()),
                )
            )
            .mappings()
            .first()
        )
        if existing:
            raise HTTPException(409, "An active invitation already exists.")
        item = dict(
            id=str(uuid4()),
            workspace_id=workspace_id,
            owner=user["id"],
            username=username,
            role=body.role,
            state="pending",
            expires=int(time.time()) + 7 * 86400,
        )
        db.execute(insert(invitations).values(**item))
    return item


@router.get("/invitations")
def incoming_invitations(user: User):
    with engine.connect() as db:
        rows = db.execute(
            select(invitations, workspaces.c.name.label("workspace_name"))
            .join(workspaces, workspaces.c.id == invitations.c.workspace_id)
            .where(
                invitations.c.username == user["username"],
                invitations.c.state == "pending",
                invitations.c.expires > int(time.time()),
            )
        ).mappings()
        return [dict(row) for row in rows]


@router.post("/invitations/{invitation_id}/accept")
def accept_invite(invitation_id: str, user: User):
    with engine.begin() as db:
        row = (
            db.execute(
                update(invitations)
                .where(
                    invitations.c.id == invitation_id,
                    invitations.c.username == user["username"],
                    invitations.c.state == "pending",
                    invitations.c.expires > int(time.time()),
                )
                .values(state="accepted")
                .returning(invitations)
            )
            .mappings()
            .first()
        )
        if not row:
            raise HTTPException(404, "Active invitation not found.")
        member = db.scalar(
            select(memberships.c.id).where(
                and_(
                    memberships.c.workspace_id == row["workspace_id"],
                    memberships.c.user_id == user["id"],
                )
            )
        )
        if not member:
            db.execute(
                insert(memberships).values(
                    id=str(uuid4()),
                    workspace_id=row["workspace_id"],
                    user_id=user["id"],
                    role=row["role"],
                )
            )
    return {"workspace_id": row["workspace_id"]}


@router.delete("/workspaces/{workspace_id}/invitations/{invitation_id}")
def revoke_invite(workspace_id: str, invitation_id: str, user: User):
    with engine.begin() as db:
        workspace_member(db, user["id"], workspace_id, owner_only=True)
        removed = db.execute(
            update(invitations)
            .where(
                invitations.c.id == invitation_id,
                invitations.c.workspace_id == workspace_id,
                invitations.c.state == "pending",
            )
            .values(state="revoked")
            .returning(invitations.c.id)
        ).scalar_one_or_none()
        if not removed:
            raise HTTPException(404, "Active invitation not found.")
    return {"ok": True}
