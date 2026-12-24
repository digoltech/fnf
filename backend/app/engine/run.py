from app.engine.schema import Graph, Value
from app.integrations.registry import HANDLERS


def execute(graph: Graph, inputs: dict[str, Value]) -> dict:
    nodes = {n.id: n for n in graph.nodes}
    routes = {(e.source, e.port): e.target for e in graph.edges}
    key: str | None = next(n.id for n in graph.nodes if n.kind == "manual")
    data = inputs.copy()
    steps = []
    while key:
        node = nodes[key]
        result = HANDLERS[node.kind](node, data)
        steps.append(
            dict(
                id=key,
                label=node.label,
                port=result.port,
                message=result.message,
                output=data.copy(),
            )
        )
        if result.failed:
            return dict(steps=steps, output=data, status="failed", error=result.message)
        key = routes.get((key, result.port))
    return dict(steps=steps, output=data, status="succeeded")
