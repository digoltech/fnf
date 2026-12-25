FROM python:3.13-slim
COPY --from=ghcr.io/astral-sh/uv:0.13.15 /uv /usr/local/bin/
WORKDIR /service
ENV UV_LINK_MODE=copy PATH="/service/.venv/bin:${PATH}" PYTHONUNBUFFERED=1
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY . .

# The filesystem storage backend's root, pre-created and owned by the runtime
# user. Docker initialises an empty named volume from whatever the image has at
# the mount point, ownership included; without this the volume mounts as root
# and the process below — which is not root — cannot write to it, so
# /health reports storage unhealthy and the container never passes its
# healthcheck. Unused when STORAGE_BACKEND=s3.
RUN mkdir -p /service/.storage && chown 10001:10001 /service/.storage

USER 10001
CMD ["uvicorn","app.main:app","--host","0.0.0.0","--port","8000"]
