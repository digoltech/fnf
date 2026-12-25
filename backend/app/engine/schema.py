"""Shared, closed set of node types. Untrusted JSON never becomes executable code."""

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

Id = Annotated[str, Field(pattern=r"^[a-zA-Z][a-zA-Z0-9_-]{0,49}$")]
Value = str | int | float | bool | None


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)


class Node(Model):
    id: Id
    kind: Literal["manual", "set", "if", "filter", "notify", "stop", "error"]
    label: str = Field(min_length=1, max_length=80)
    x: float = Field(ge=-10000, le=10000)
    y: float = Field(ge=-10000, le=10000)
    field: Id = "status"
    value: Value = "new"


class Edge(Model):
    source: Id
    target: Id
    port: Literal["next", "yes", "no"] = "next"


class Graph(Model):
    schema_version: Literal[1] = 1
    name: str = Field(min_length=1, max_length=100)
    nodes: list[Node] = Field(min_length=1, max_length=50)
    edges: list[Edge] = Field(max_length=100)

    @model_validator(mode="after")
    def check_graph(self):
        nodes = {n.id: n for n in self.nodes}
        triggers = [n.id for n in self.nodes if n.kind == "manual"]
        if len(nodes) != len(self.nodes) or len(triggers) != 1:
            raise ValueError("Use unique node IDs and exactly one manual trigger.")
        links: dict[str, dict[str, str]] = {key: {} for key in nodes}
        for e in self.edges:
            if e.source not in nodes or e.target not in nodes:
                raise ValueError("Connection references an unknown node.")
            kind = nodes[e.source].kind
            ports = (
                {"yes", "no"} if kind == "if" else set() if kind in {"stop", "error"} else {"next"}
            )
            if e.port not in ports or e.port in links[e.source]:
                raise ValueError("Each output accepts one connection. Check the selected port.")
            links[e.source][e.port] = e.target
        seen: set[str] = set()

        def visit(key: str, path: set[str]):
            if key in path:
                raise ValueError("Remove the cycle. Loops are not supported yet.")
            if key in seen:
                return
            seen.add(key)
            if nodes[key].kind == "if" and len(links[key]) != 2:
                raise ValueError("Connect both Yes and No branches.")
            for dest in links[key].values():
                visit(dest, path | {key})

        visit(triggers[0], set())
        if len(seen) != len(nodes):
            raise ValueError("Connect every node to the trigger.")
        return self
