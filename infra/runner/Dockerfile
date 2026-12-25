# Sandbox host for customer-supplied code.
#
# AD-8: this is a trust boundary, not a scaling unit. It is the only component
# separated from day one regardless of load, because its separation is
# justified by security rather than throughput. A subprocess inside the activity
# worker is not an isolation boundary.
#
# It ships DISABLED. The compose service sits behind the `runner` profile and is
# not started by `docker compose up`. It executes nothing until isolation,
# network restriction, resource limits and cleanup each pass independent tests
# (Stage C). Its presence here fixes the shape so that work cannot be quietly
# skipped later by running customer code inside a worker "just for now".

FROM python:3.13-slim

# No package manager, no shell utilities beyond what the interpreter needs, no
# curl, no git. Anything added here is reachable by customer code.
RUN apt-get purge -y --auto-remove && rm -rf /var/lib/apt/lists/*

# An unprivileged, non-root, no-login account with no home directory to write
# into. The job's only writable path is the tmpfs the compose service mounts at
# /sandbox, which is discarded when the container exits.
RUN useradd --no-create-home --shell /usr/sbin/nologin --uid 10001 runner
WORKDIR /sandbox
USER 10001

# Deliberately inert. Replacing this with a real supervisor is the Stage C task,
# and the tests named in AD-8 gate that change.
ENTRYPOINT ["python", "-c", "raise SystemExit('fnF runner is not implemented. See AD-8 in project-documentation/ARCHITECTURE_AND_ROADMAP.md.')"]
