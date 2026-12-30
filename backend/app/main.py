import secrets
import time
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pwdlib import PasswordHash
from pydantic import Field, SecretStr
from sqlalchemy import delete, insert, select, update
from sqlalchemy.exc import IntegrityError

from app.ai.drafts import draft, sample
from app.auth import User, digest
from app.config import settings
from app.db import engine, flows, runs, sessions, users, versions
from app.engine.run import execute
from app.engine.schema import Graph, Model, Value
from app.health import check_components
from app.integrations.registry import NODE_CATALOG
from app.observability import RequestContextMiddleware, configure_logging
from app.workspaces import EditableProject, Project, provision
from app.workspaces import router as workspace_router

# Before the application object, so that anything logged during startup is
# already rendered in the configured format.
configure_logging()

app = FastAPI(title="fnF developer API", version="0.1.0")
app.add_middleware(RequestContextMiddleware)
app.include_router(workspace_router)
hasher = PasswordHash.recommended()


class Login(Model):
    username: str = Field(pattern=r"^[a-zA-Z0-9_-]{3,40}$")
    email: str | None = None
    password: SecretStr = Field(min_length=10, max_length=128)


class Edit(Model):
    graph: Graph
    revision: int = Field(ge=1)


class Prompt(Model):
    prompt: str = Field(min_length=1, max_length=1500)


class Simulation(Model):
    graph: Graph
    inputs: dict[str, Value]


@app.middleware("http")
async def require_header(request: Request, call_next):
    if request.method not in {"GET", "HEAD", "OPTIONS"} and request.headers.get("x-fnf") != "1":
        return JSONResponse({"detail": "Supply X-FnF: 1"}, 403)
    result = await call_next(request)
    result.headers["Cache-Control"] = "no-store"
    return result


@app.exception_handler(RequestValidationError)
async def invalid(request: Request, exc: RequestValidationError):
    err = exc.errors()[0]
    return JSONResponse({"detail": str(err["loc"][-1]) + ": " + err["msg"]}, 422)


@app.get("/health")
async def health(response: Response):
    """Report each dependency separately.

    The pilot's version raised on the first failure, so a Redis outage and a
    database outage were indistinguishable from the outside, and a deploy script
    had nothing to gate on but a 500. Each component is now probed
    independently and named in the response. The overall `ok` covers only the
    components this process cannot work without, so a degraded optional
    dependency is visible without failing the container's healthcheck.
    """
    report = await check_components()
    if not report["ok"]:
        response.status_code = 503
    return report


@app.post("/auth/{action}")
def login(action: str, body: Login, response: Response):
    username = body.username.lower()
    password = body.password.get_secret_value()
    with engine.begin() as db:
        if action == "register":
            uid = str(uuid4())
            try:
                db.execute(
                    insert(users).values(
                        id=uid,
                        username=username,
                        email=body.email,
                        password=hasher.hash(password),
                    )
                )
            except IntegrityError:
                raise HTTPException(409, "Username already in use")
            provision(db, uid, f"{username}'s workspace", personal=True)
        elif action == "login":
            r = db.execute(select(users).where(users.c.username == username)).mappings().first()
            if not r or not hasher.verify(password, r["password"]):
                raise HTTPException(401, "Incorrect username or password")
            uid = r["id"]
        else:
            raise HTTPException(404)
        raw = secrets.token_urlsafe(32)
        db.execute(
            insert(sessions).values(digest=digest(raw), owner=uid, expires=int(time.time()) + 43200)
        )
    response.set_cookie(
        "fnf", raw, httponly=True, secure=settings.secure_cookie, samesite="lax", max_age=43200
    )
    return {"username": username}


@app.post("/logout")
def logout(request: Request, response: Response):
    with engine.begin() as db:
        db.execute(
            delete(sessions).where(sessions.c.digest == digest(request.cookies.get("fnf", "")))
        )
    response.delete_cookie("fnf")
    return {"ok": True}


@app.get("/me")
def profile(user: User):
    return {
        **user,
        "ai": "provider" if settings.ai_model else "offline",
        "runtime": settings.runtime,
    }


@app.get("/sample")
def example() -> Graph:
    return sample()


@app.get("/node-types")
def node_types(project: Project):
    return NODE_CATALOG


@app.post("/draft")
async def propose(body: Prompt, user: User, project: EditableProject) -> Graph:
    try:
        return await draft(body.prompt)
    except Exception:
        raise HTTPException(
            502, "Provider unavailable or returned an invalid graph. Review model settings."
        )


@app.get("/flows")
def library(project: Project):
    with engine.connect() as db:
        return [
            dict(r)
            for r in db.execute(
                select(flows).where(
                    flows.c.project_id == project["id"], flows.c.archived.is_(False)
                )
            ).mappings()
        ]


@app.post("/flows")
def create(graph: Graph, user: User, project: EditableProject):
    item = dict(
        id=str(uuid4()),
        owner=user["id"],
        project_id=project["id"],
        graph=graph.model_dump(),
        revision=1,
        archived=False,
    )
    with engine.begin() as db:
        db.execute(insert(flows).values(**item))
    return item


@app.put("/flows/{flow_id}")
def edit(flow_id: str, body: Edit, project: EditableProject):
    with engine.begin() as db:
        item = (
            db.execute(
                update(flows)
                .where(
                    flows.c.id == flow_id,
                    flows.c.project_id == project["id"],
                    flows.c.revision == body.revision,
                    flows.c.archived.is_(False),
                )
                .values(graph=body.graph.model_dump(), revision=body.revision + 1)
                .returning(flows)
            )
            .mappings()
            .first()
        )
        if not item:
            raise HTTPException(409, "Draft changed or missing. Reload from the library.")
    return dict(item)


@app.get("/flows/{flow_id}")
def get_flow(flow_id: str, project: Project):
    with engine.connect() as db:
        row = (
            db.execute(
                select(flows).where(
                    flows.c.id == flow_id,
                    flows.c.project_id == project["id"],
                    flows.c.archived.is_(False),
                )
            )
            .mappings()
            .first()
        )
    if not row:
        raise HTTPException(404, "Workflow not found.")
    return dict(row)


@app.post("/flows/{flow_id}/duplicate")
def duplicate_flow(flow_id: str, user: User, project: EditableProject):
    row = get_flow(flow_id, project)
    graph = Graph.model_validate(row["graph"])
    graph.name = graph.name[:94] + " copy"
    return create(graph, user, project)


@app.delete("/flows/{flow_id}")
def archive_flow(flow_id: str, project: EditableProject):
    with engine.begin() as db:
        changed = db.execute(
            update(flows)
            .where(
                flows.c.id == flow_id,
                flows.c.project_id == project["id"],
                flows.c.archived.is_(False),
            )
            .values(archived=True)
            .returning(flows.c.id)
        ).scalar_one_or_none()
        if not changed:
            raise HTTPException(404, "Workflow not found.")
    return {"ok": True}


@app.get("/flows/{flow_id}/versions")
def workflow_versions(flow_id: str, project: Project):
    with engine.connect() as db:
        rows = db.execute(
            select(versions.c.id, versions.c.revision, versions.c.graph)
            .join(flows, flows.c.id == versions.c.flow)
            .where(versions.c.flow == flow_id, flows.c.project_id == project["id"])
            .order_by(versions.c.revision.desc())
        ).mappings()
        return [dict(row) for row in rows]


@app.post("/validate")
def validate_workflow(graph: Graph, project: Project):
    return {"valid": True, "nodes": len(graph.nodes), "edges": len(graph.edges)}


@app.post("/simulate")
def simulate_workflow(body: Simulation, project: Project):
    return {"mode": "simulation", "result": execute(body.graph, body.inputs)}


@app.post("/flows/{flow_id}/publish")
def publish(flow_id: str, revision: int, user: User, project: EditableProject):
    with engine.begin() as db:
        item = (
            db.execute(
                select(flows)
                .where(
                    flows.c.id == flow_id,
                    flows.c.project_id == project["id"],
                    flows.c.revision == revision,
                    flows.c.archived.is_(False),
                )
                .with_for_update()
            )
            .mappings()
            .first()
        )
        if not item:
            raise HTTPException(409, "Save the current draft before publishing.")
        vid = db.scalar(
            select(versions.c.id).where(versions.c.flow == flow_id, versions.c.revision == revision)
        )
        if not vid:
            vid = str(uuid4())
            db.execute(
                insert(versions).values(
                    id=vid, flow=flow_id, revision=revision, graph=item["graph"], owner=user["id"]
                )
            )
    return {"version": vid, "revision": revision}


@app.post("/versions/{version_id}/run")
async def run(version_id: str, inputs: dict[str, Value], user: User, project: EditableProject):
    with engine.connect() as db:
        graph = db.scalar(
            select(versions.c.graph)
            .join(flows, flows.c.id == versions.c.flow)
            .where(
                versions.c.id == version_id,
                flows.c.project_id == project["id"],
                flows.c.archived.is_(False),
            )
        )
    if not graph:
        raise HTTPException(404, "Unknown publication")
    key = str(uuid4())
    if settings.runtime == "temporal":
        from temporalio.client import Client

        from app.orchestration import QUEUE, RunGraph

        try:
            client = await Client.connect(settings.temporal_address)
            result = await client.execute_workflow(
                RunGraph.run,
                {"graph": graph, "inputs": inputs},
                id=key,
                task_queue=QUEUE,
                execution_timeout=timedelta(seconds=25),
            )
        except Exception:
            raise HTTPException(503, "Check Temporal and the fnF worker.")
    else:
        result = execute(Graph.model_validate(graph), inputs)
    item = dict(
        id=key,
        version=version_id,
        owner=user["id"],
        created=datetime.now(timezone.utc).isoformat(),
        result=result,
    )
    with engine.begin() as db:
        db.execute(insert(runs).values(**item))
    return item


@app.get("/runs")
def history(project: Project):
    with engine.connect() as db:
        rows = db.execute(
            select(runs, versions.c.revision, versions.c.flow)
            .select_from(
                runs.join(versions, runs.c.version == versions.c.id).join(
                    flows, flows.c.id == versions.c.flow
                )
            )
            .where(flows.c.project_id == project["id"])
            .order_by(runs.c.created.desc())
            .limit(25)
        ).mappings()
        return [dict(r) for r in rows]
