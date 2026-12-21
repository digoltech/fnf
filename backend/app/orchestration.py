from datetime import timedelta

from temporalio import workflow
from temporalio.common import RetryPolicy

QUEUE = "fnf-pilot"


@workflow.defn
class RunGraph:
    @workflow.run
    async def run(self, payload: dict) -> dict:
        # The pilot has only pure local actions. Split provider calls into
        # individual idempotent activities before adding real side effects.
        return await workflow.execute_activity(
            "simulate_graph",
            payload,
            start_to_close_timeout=timedelta(seconds=10),
            retry_policy=RetryPolicy(maximum_attempts=2),
        )
