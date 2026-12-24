"""Session authentication shared by the starter and versioned API."""

import hashlib
import time
from typing import Annotated

from fastapi import Depends, HTTPException, Request
from sqlalchemy import select

from app.db import engine, sessions, users


def digest(raw: str) -> str:
    return hashlib.sha256(raw.encode()).hexdigest()


def current(request: Request) -> dict:
    token = digest(request.cookies.get("fnf", ""))
    with engine.connect() as db:
        row = (
            db.execute(
                select(users.c.id, users.c.username)
                .join(sessions)
                .where(sessions.c.digest == token, sessions.c.expires > int(time.time()))
            )
            .mappings()
            .first()
        )
    if not row:
        raise HTTPException(401, "Sign in to continue")
    return dict(row)


User = Annotated[dict, Depends(current)]
