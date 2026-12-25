"""Dependency health checks.

Separate from the route so the deploy script, the compose healthcheck and the
workers all report against the same definition of healthy.

Two rules hold throughout:

* A check never raises. A failure is a result, because the point of this module
  is to distinguish *which* dependency is down, and an exception collapses that
  back into one bit.
* A check is bounded. Every probe has a timeout shorter than the interval the
  compose healthcheck polls at, so a hung dependency reports as unhealthy
  rather than as a hung healthcheck.
"""

from __future__ import annotations

import asyncio
import time
from dataclasses import dataclass, field
from typing import Any

from sqlalchemy import text

from app.config import settings
from app.observability import get_logger

log = get_logger("fnf.health")

# Shorter than the 5s interval of the compose healthcheck, so a stuck
# dependency cannot stack probes on top of each other.
PROBE_TIMEOUT_SECONDS = 3.0


@dataclass
class ComponentHealth:
    name: str
    # Whether the process can do its job without this one. A degraded optional
    # component is reported but does not fail the overall check.
    required: bool
    ok: bool = False
    detail: str | None = None
    latency_ms: float | None = None
    skipped: bool = False
    extra: dict[str, Any] = field(default_factory=dict)

    def as_dict(self) -> dict[str, Any]:
        body: dict[str, Any] = {"ok": self.ok, "required": self.required}
        if self.skipped:
            body["skipped"] = True
        if self.detail:
            body["detail"] = self.detail
        if self.latency_ms is not None:
            body["latency_ms"] = round(self.latency_ms, 1)
        body.update(self.extra)
        return body


async def _timed(component: ComponentHealth, probe) -> ComponentHealth:
    """Run one probe under a timeout and record the outcome on the component."""
    started = time.perf_counter()
    try:
        await asyncio.wait_for(probe(), timeout=PROBE_TIMEOUT_SECONDS)
        component.ok = True
    except TimeoutError:
        component.detail = f"Did not respond within {PROBE_TIMEOUT_SECONDS:g}s."
    except Exception as exc:
        # The message, not the traceback: this body is served over HTTP and a
        # traceback would disclose paths and library versions.
        component.detail = f"{type(exc).__name__}: {exc}"
        log.warning("health.component_failed", component=component.name, error=str(exc))
    component.latency_ms = (time.perf_counter() - started) * 1000
    return component


async def check_database() -> ComponentHealth:
    component = ComponentHealth(name="database", required=True)

    async def probe() -> None:
        from anyio import to_thread

        from app.db import engine

        def query() -> None:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))

        await to_thread.run_sync(query)

    return await _timed(component, probe)


async def check_redis() -> ComponentHealth:
    # Optional: Redis holds rate limits, status fan-out and locks, all of which
    # are derived state. The API answers correctly without it, more slowly and
    # with weaker throttling, so losing it is degradation rather than an outage.
    component = ComponentHealth(name="redis", required=False)
    if not settings.redis_url:
        component.ok = True
        component.skipped = True
        component.detail = "REDIS_URL is not set."
        return component

    async def probe() -> None:
        from redis.asyncio import Redis

        client = Redis.from_url(settings.redis_url, socket_connect_timeout=2)
        try:
            await client.ping()
        finally:
            await client.aclose()

    return await _timed(component, probe)


async def check_temporal() -> ComponentHealth:
    component = ComponentHealth(name="temporal", required=settings.runtime == "temporal")
    if settings.runtime != "temporal":
        component.ok = True
        component.skipped = True
        component.detail = "RUNTIME is inline; no orchestrator is used."
        return component

    async def probe() -> None:
        from temporalio.client import Client

        client = await Client.connect(
            settings.temporal_address, namespace=settings.temporal_namespace
        )
        # Asks the frontend service itself rather than just opening a socket,
        # so a server that is listening but not yet serving reports unhealthy.
        await client.service_client.check_health()

    checked = await _timed(component, probe)
    checked.extra["namespace"] = settings.temporal_namespace
    return checked


async def check_storage() -> ComponentHealth:
    component = ComponentHealth(name="storage", required=True)

    async def probe() -> None:
        from app.storage import get_storage

        await get_storage().health()

    checked = await _timed(component, probe)
    checked.extra["backend"] = settings.storage_backend
    return checked


async def check_components() -> dict[str, Any]:
    """Probe every dependency concurrently and summarise.

    Concurrently because a serial walk of four probes at a three-second timeout
    each exceeds the healthcheck interval, which would mark a healthy container
    as unhealthy under partial failure.
    """
    results = await asyncio.gather(
        check_database(), check_redis(), check_temporal(), check_storage()
    )
    components = {item.name: item for item in results}
    degraded = [name for name, item in components.items() if not item.ok and not item.required]
    return {
        "ok": all(item.ok for item in results if item.required),
        "environment": settings.app_env,
        "runtime": settings.runtime,
        "degraded": degraded,
        "components": {name: item.as_dict() for name, item in components.items()},
    }


__all__ = ["ComponentHealth", "check_components"]
