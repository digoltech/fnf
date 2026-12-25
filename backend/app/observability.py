"""Structured logging and request correlation.

`structlog` was already a declared dependency and entirely unused. It is wired
up here because the Stage A exit gate is diagnosed from logs: when a worker is
killed mid-write and recovers, the evidence that no duplicate effect occurred is
a sequence of events across the API, the dispatcher and two worker pools. Those
lines are only joinable if they carry the same request and run identifiers.

Development gets readable console output. Everywhere else gets one JSON object
per line, which is what a collector can index.
"""

from __future__ import annotations

import logging
import sys
import uuid
from contextvars import ContextVar

import structlog
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.config import settings

# The header a client or an upstream proxy may supply to tie its own trace to
# ours. Accepted but never trusted as an identifier: it is sanitised below.
REQUEST_ID_HEADER = "x-request-id"

_request_id: ContextVar[str | None] = ContextVar("request_id", default=None)


def current_request_id() -> str | None:
    return _request_id.get()


def configure_logging() -> None:
    """Install the processor chain. Safe to call more than once."""
    level = getattr(logging, settings.log_level.upper())

    shared: list[structlog.typing.Processor] = [
        structlog.contextvars.merge_contextvars,
        structlog.stdlib.add_log_level,
        structlog.stdlib.add_logger_name,
        structlog.processors.TimeStamper(fmt="iso", utc=True),
        structlog.processors.StackInfoRenderer(),
        # Renders an exception into the event rather than a separate traceback
        # block, so one failure is one log line.
        structlog.processors.format_exc_info,
    ]

    renderer: structlog.typing.Processor = (
        structlog.processors.JSONRenderer()
        if settings.log_format == "json"
        else structlog.dev.ConsoleRenderer(colors=sys.stderr.isatty())
    )

    # The standard-library logger factory, not PrintLogger: uvicorn, SQLAlchemy
    # and temporalio all log through `logging`, and routing structlog through
    # the same place keeps the output one stream in one format rather than two
    # interleaved ones. `add_logger_name` also requires it — PrintLogger has no
    # name for it to read.
    structlog.configure(
        processors=[*shared, renderer],
        wrapper_class=structlog.stdlib.BoundLogger,
        logger_factory=structlog.stdlib.LoggerFactory(),
        cache_logger_on_first_use=True,
    )

    # One handler, on the root logger, writing to stderr. Everything else
    # propagates to it.
    logging.basicConfig(format="%(message)s", stream=sys.stderr, level=level, force=True)
    for name in ("uvicorn", "uvicorn.error", "uvicorn.access", "sqlalchemy.engine", "temporalio"):
        logger = logging.getLogger(name)
        logger.handlers.clear()
        logger.propagate = True

    # Access logs are emitted by the middleware below with far more context, so
    # uvicorn's own one-line version is suppressed rather than duplicated.
    logging.getLogger("uvicorn.access").disabled = True


def _clean_request_id(raw: str | None) -> str:
    """Accept an upstream identifier, but never echo arbitrary bytes.

    An unsanitised header lands in every downstream log line and in any system
    that indexes them, which makes it a log-injection vector.
    """
    if not raw:
        return uuid.uuid4().hex
    candidate = raw.strip()[:64]
    if candidate and all(c.isalnum() or c in "-_" for c in candidate):
        return candidate
    return uuid.uuid4().hex


class RequestContextMiddleware:
    """Assign every request an id, bind it to the log context, return it.

    Written against the raw ASGI interface rather than Starlette's
    BaseHTTPMiddleware, which wraps the response in a second task and breaks
    context propagation for exactly the values this class exists to propagate.
    """

    def __init__(self, app: ASGIApp) -> None:
        self._app = app
        self._log = structlog.get_logger("fnf.request")

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self._app(scope, receive, send)
            return

        headers = {
            k.decode("latin-1").lower(): v.decode("latin-1") for k, v in scope.get("headers", [])
        }
        request_id = _clean_request_id(headers.get(REQUEST_ID_HEADER))

        token = _request_id.set(request_id)
        structlog.contextvars.bind_contextvars(
            request_id=request_id,
            method=scope.get("method"),
            path=scope.get("path"),
        )

        status_holder: dict[str, int] = {}

        async def send_with_request_id(message: Message) -> None:
            if message["type"] == "http.response.start":
                status_holder["status"] = message["status"]
                message.setdefault("headers", [])
                message["headers"].append((REQUEST_ID_HEADER.encode(), request_id.encode()))
            await send(message)

        try:
            await self._app(scope, receive, send_with_request_id)
        except Exception:
            # Logged here so the request context is still bound; re-raised so
            # the exception handlers still produce the response.
            self._log.exception("request.failed")
            raise
        else:
            self._log.info("request.completed", status=status_holder.get("status"))
        finally:
            structlog.contextvars.unbind_contextvars("request_id", "method", "path")
            _request_id.reset(token)


def get_logger(name: str) -> structlog.stdlib.BoundLogger:
    return structlog.get_logger(name)


__all__ = [
    "REQUEST_ID_HEADER",
    "RequestContextMiddleware",
    "configure_logging",
    "current_request_id",
    "get_logger",
]
