"""Pure, offline node handlers. Keep real provider I/O inside dedicated activities."""

from dataclasses import dataclass
from typing import Callable

from app.engine.schema import Node, Value


@dataclass
class Outcome:
    port: str = "next"
    message: str = ""
    failed: bool = False


def manual(n: Node, data: dict[str, Value]):
    return Outcome(message="Received test data")


def assign(n: Node, data: dict[str, Value]):
    data[n.field] = n.value
    return Outcome(message=f"Updated {n.field}")


def condition(n: Node, data: dict[str, Value]):
    val = data.get(n.field)
    matched = n.field in data and type(val) is type(n.value) and val == n.value
    return Outcome("yes" if matched else "no", f"{n.field} match: {matched}")


def filter_items(n: Node, data: dict[str, Value]):
    matched = condition(n, data).port == "yes"
    return Outcome(
        "next" if matched else "filtered", f"{n.field}: {'accepted' if matched else 'filtered out'}"
    )


def notify(n: Node, data: dict[str, Value]):
    return Outcome(message=f"Simulated notification: {n.value}")


def stop(n: Node, data: dict[str, Value]):
    return Outcome(message="Stopped by rule")


def fail(n: Node, data: dict[str, Value]):
    return Outcome(message=str(n.value or "Stopped with an error"), failed=True)


HANDLERS: dict[str, Callable[[Node, dict[str, Value]], Outcome]] = {
    "manual": manual,
    "set": assign,
    "if": condition,
    "filter": filter_items,
    "notify": notify,
    "stop": stop,
    "error": fail,
}

NODE_CATALOG = [
    {
        "kind": "manual",
        "name": "Manual trigger",
        "category": "Trigger",
        "description": "Start with test data.",
        "ports": ["next"],
        "fields": [],
    },
    {
        "kind": "set",
        "name": "Edit field",
        "category": "Data",
        "description": "Set or replace a field value.",
        "ports": ["next"],
        "fields": ["field", "value"],
    },
    {
        "kind": "if",
        "name": "Condition",
        "category": "Logic",
        "description": "Branch by an exact typed field match.",
        "ports": ["yes", "no"],
        "fields": ["field", "value"],
    },
    {
        "kind": "filter",
        "name": "Filter",
        "category": "Logic",
        "description": "Continue only when a field matches.",
        "ports": ["next"],
        "fields": ["field", "value"],
    },
    {
        "kind": "notify",
        "name": "Simulated notification",
        "category": "Test",
        "description": "Record a notification in a simulation without sending it.",
        "ports": ["next"],
        "fields": ["value"],
    },
    {
        "kind": "stop",
        "name": "Stop",
        "category": "Logic",
        "description": "Finish this path successfully.",
        "ports": [],
        "fields": [],
    },
    {
        "kind": "error",
        "name": "Stop with error",
        "category": "Logic",
        "description": "Finish the run with a recorded failure.",
        "ports": [],
        "fields": ["value"],
    },
]
