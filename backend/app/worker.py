import asyncio

from temporalio import activity
from temporalio.client import Client
from temporalio.worker import Worker

from app.config import settings
from app.engine.run import execute
from app.engine.schema import Graph
from app.orchestration import QUEUE, RunGraph


@activity.defn
async def simulate_graph(payload: dict) -> dict:
    return execute(Graph.model_validate(payload["graph"]), payload["inputs"])


async def main():
    client = await Client.connect(settings.temporal_address)
    worker = Worker(client, task_queue=QUEUE, workflows=[RunGraph], activities=[simulate_graph])
    await worker.run()


if __name__ == "__main__":
    asyncio.run(main())
