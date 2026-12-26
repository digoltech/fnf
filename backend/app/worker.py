"""Temporal workers.

Two roles, two processes, per the deployable-units table in
ARCHITECTURE_AND_ROADMAP.md:

``orchestrator``
    Runs workflow code only. Deterministic, replayable, and forbidden from
    doing I/O of any kind (AD-3's consequence). It holds no credentials and has
    no route to the internet, because it needs neither.

``activity``
    Runs activities only. Every network call, every database write and every
    provider interaction happens here, behind the egress proxy.

They are separated now rather than later because the separation is what makes
"the interpreter is deterministic" an enforceable claim instead of a convention.
A single process running both lets an accidental `httpx` call inside workflow
code work perfectly until the first replay, which is the worst possible time to
discover it.

Run one:
    python -m app.worker --role orchestrator
    python -m app.worker --role activity
"""

from __future__ import annotations

import argparse
import asyncio
import signal
from typing import Literal

from temporalio import activity
from temporalio.client import Client
from temporalio.worker import Worker

from app.config import settings
from app.engine.run import execute
from app.engine.schema import Graph
from app.observability import configure_logging, get_logger
from app.orchestration import QUEUE, RunGraph

Role = Literal["orchestrator", "activity"]

log = get_logger("fnf.worker")


@activity.defn
async def simulate_graph(payload: dict) -> dict:
    return execute(Graph.model_validate(payload["graph"]), payload["inputs"])


# Every activity the pool should serve. Phase 4 adds the real ones — an HTTP
# request, a provider write, a credential resolution — each of which must be
# individually idempotent, because Temporal will retry it.
ACTIVITIES = [simulate_graph]

# Workflow definitions the orchestrator replays.
WORKFLOWS = [RunGraph]


def build_worker(client: Client, role: Role) -> Worker:
    if role == "orchestrator":
        return Worker(
            client,
            task_queue=QUEUE,
            workflows=WORKFLOWS,
            # Deliberately no activities. If workflow code ever reaches for one
            # that this pool does not serve, the task fails loudly here rather
            # than silently succeeding against a co-located implementation.
            max_concurrent_workflow_tasks=100,
        )
    return Worker(
        client,
        task_queue=QUEUE,
        activities=ACTIVITIES,
        # Bounded so one pool cannot exhaust the database connection pool or
        # the provider rate limit. Raise it, or split per queue, when a measured
        # queue depth justifies it.
        max_concurrent_activities=20,
    )


async def run(role: Role) -> None:
    configure_logging()
    log.info(
        "worker.connecting",
        role=role,
        address=settings.temporal_address,
        namespace=settings.temporal_namespace,
        queue=QUEUE,
    )
    client = await Client.connect(settings.temporal_address, namespace=settings.temporal_namespace)
    worker = build_worker(client, role)

    # Shut down on SIGTERM rather than being killed. An activity in flight gets
    # the chance to finish and record its attempt; without this, a deploy looks
    # exactly like the killed-worker scenario the exit gate tests for, and real
    # recovery bugs hide behind routine restarts.
    stopping = asyncio.Event()

    def request_stop(*_: object) -> None:
        log.info("worker.stopping", role=role)
        stopping.set()

    loop = asyncio.get_running_loop()
    for sig in (signal.SIGTERM, signal.SIGINT):
        try:
            loop.add_signal_handler(sig, request_stop)
        except NotImplementedError:
            # Windows has no add_signal_handler for these; fall back to the
            # synchronous handler, which is enough for local development.
            signal.signal(sig, request_stop)

    log.info("worker.started", role=role)
    async with worker:
        await stopping.wait()
    log.info("worker.stopped", role=role)


def main() -> None:
    parser = argparse.ArgumentParser(description="fnF Temporal worker")
    parser.add_argument(
        "--role",
        choices=("orchestrator", "activity"),
        default="activity",
        help="Which pool this process joins. See the module docstring.",
    )
    args = parser.parse_args()
    asyncio.run(run(args.role))


if __name__ == "__main__":
    main()
