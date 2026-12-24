from fastapi.testclient import TestClient

from app.main import app


def register(client, username):
    assert (
        client.post(
            "/auth/register", json={"username": username, "password": "test-password-123"}
        ).status_code
        == 200
    )


def test_workspace_invitation_and_project_isolation(client):
    register(client, "owner")
    workspace = client.post("/v1/workspaces", json={"name": "Sales"}).json()
    workspace_id = workspace["id"]
    project = workspace["projects"][0]
    scope = {"X-FnF-Project": project["id"]}
    graph = client.get("/sample").json()
    record = client.post("/flows", json=graph, headers=scope).json()
    assert record["project_id"] == project["id"]
    assert client.get("/flows").json() == []
    invitation = client.post(
        f"/v1/workspaces/{workspace_id}/invitations",
        json={"username": "teammate", "role": "viewer"},
    ).json()
    with TestClient(app, headers={"X-FnF": "1"}) as other:
        register(other, "teammate")
        assert other.get("/flows", headers=scope).status_code == 404
        assert other.get("/invitations").status_code == 404
        assert other.get("/v1/invitations").json()[0]["id"] == invitation["id"]
        assert other.post(f"/v1/invitations/{invitation['id']}/accept").status_code == 200
        assert other.get("/flows", headers=scope).json()[0]["id"] == record["id"]
        assert other.post("/flows", json=graph, headers=scope).status_code == 403
        assert (
            other.post(
                f"/v1/workspaces/{workspace_id}/projects", json={"name": "Private"}
            ).status_code
            == 403
        )
        members = client.get(f"/v1/workspaces/{workspace_id}/memberships").json()
        member = next(item for item in members if item["username"] == "teammate")
        member_url = f"/v1/workspaces/{workspace_id}/memberships/{member['id']}"
        assert client.patch(member_url, json={"role": "editor"}).status_code == 200
        assert other.post("/flows", json=graph, headers=scope).status_code == 200
        assert client.delete(member_url).status_code == 200
        assert other.get("/flows", headers=scope).status_code == 404


def test_create_and_rename_project(client):
    register(client, "builder")
    workspace = client.get("/v1/workspaces").json()[0]
    url = f"/v1/workspaces/{workspace['id']}/projects"
    created = client.post(url, json={"name": "Operations"})
    assert created.status_code == 201
    project_id = created.json()["id"]
    assert client.post(url, json={"name": "Operations"}).status_code == 409
    assert client.patch(f"{url}/{project_id}", json={"name": "Finance"}).status_code == 200
    assert [row["name"] for row in client.get(url).json()] == ["Finance", "General"]
