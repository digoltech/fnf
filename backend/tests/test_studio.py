import pytest
from pydantic import ValidationError

from app.ai.drafts import sample
from app.engine.run import execute
from app.engine.schema import Graph
from app.worker import simulate_graph


def register(c, name="builder"):
    user = {"username": name, "password": "only-for-testing"}
    assert c.post("/auth/register", json=user).status_code == 200
    return user


@pytest.mark.parametrize("value,last", [("high", "alert"), ("low", "later"), (None, "later")])
def test_branches(value, last):
    data = {"priority": value}
    result = execute(sample(), data)
    assert result["steps"][-1]["id"] == last
    assert "source" not in data


@pytest.mark.parametrize(
    "problem", ["duplicate", "cycle", "missing", "unknown", "unreachable", "code"]
)
def test_invalid(problem):
    data = sample().model_dump()
    if problem == "duplicate":
        data["nodes"].append(data["nodes"][1])
    if problem == "cycle":
        data["edges"][2]["target"] = "start"
    if problem == "missing":
        data["edges"].pop()
    if problem == "unknown":
        data["edges"][0]["target"] = "nowhere"
    if problem == "unreachable":
        data["nodes"].append({**data["nodes"][1], "id": "orphan"})
    if problem == "code":
        data["nodes"][1]["kind"] = "eval"
    with pytest.raises(ValidationError):
        Graph.model_validate(data)


def test_accounts(client):
    assert client.get("/flows").status_code == 401
    u = register(client)
    assert client.post("/auth/register", json=u).status_code == 409
    client.post("/logout")
    assert client.get("/me").status_code == 401
    assert client.post("/auth/login", json=u).status_code == 200
    assert client.post("/logout", headers={"x-fnf": "0"}).status_code == 403


def test_version_and_isolation(client):
    register(client)
    g = client.get("/sample").json()
    f = client.post("/flows", json=g).json()
    path = "/flows/" + f["id"]
    vid = client.post(path + "/publish?revision=1", json={}).json()["version"]
    assert client.post(path + "/publish?revision=1", json={}).json()["version"] == vid
    g["nodes"][1]["value"] = "Updated"
    edit = {"graph": g, "revision": 1}
    assert client.put(path, json=edit).json()["revision"] == 2
    assert client.put(path, json=edit).status_code == 409
    route = f"/versions/{vid}/run"
    assert client.post(route, json={}).json()["result"]["output"]["source"] == "Website"
    assert len(client.get("/runs").json()) == 1
    register(client, "another")
    assert client.get("/flows").json() == client.get("/runs").json() == []
    assert client.post(route, json={}).status_code == 404
    assert client.post(path + "/publish?revision=2", json={}).status_code == 409
    assert client.put(path, json={**edit, "revision": 2}).status_code == 409


def test_draft_never_publishes(client):
    register(client)
    r = client.post("/draft", json={"prompt": "route tier=gold"})
    assert r.json()["nodes"][2]["field"] == "tier"
    assert client.get("/flows").json() == []
    assert client.get("/runs").json() == []


@pytest.mark.asyncio
async def test_worker_contract():
    g = sample()
    assert await simulate_graph({"graph": g.model_dump(), "inputs": {}}) == execute(g, {})
