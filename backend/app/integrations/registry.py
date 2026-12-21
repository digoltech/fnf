"""Pure, offline node handlers. Keep real provider I/O inside dedicated activities."""

from dataclasses import dataclass
from typing import Callable

from app.engine.schema import Node, Value


@dataclass
class Outcome:
    port: str = "next"
    message: str = ""


def manual(n: Node, data: dict[str, Value]):
    return Outcome(message="Received test data")


def assign(n: Node, data: dict[str, Value]):
    data[n.field] = n.value
    return Outcome(message=f"Updated {n.field}")


def condition(n: Node, data: dict[str, Value]):
    val = data.get(n.field)
    matched = n.field in data and type(val) is type(n.value) and val == n.value
    return Outcome("yes" if matched else "no", f"{n.field} match: {matched}")


def notify(n: Node, data: dict[str, Value]):
    return Outcome(message=f"Simulated notification: {n.value}")


def stop(n: Node, data: dict[str, Value]):
    return Outcome(message="Stopped by rule")


HANDLERS: dict[str, Callable[[Node, dict[str, Value]], Outcome]] = {
    "manual": manual,
    "set": assign,
    "if": condition,
    "notify": notify,
    "stop": stop,
}
