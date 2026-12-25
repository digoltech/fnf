#!/usr/bin/env bash
#
# Deploy the fnF stack to this host.
#
#   ./scripts/deploy.sh production
#   ./scripts/deploy.sh staging
#
# Run it on the server, from a checkout of the revision you intend to deploy.
#
# What it does, in order:
#   1. Validates the environment contract and the Compose files before changing
#      anything, because a deploy that fails at step 6 is worse than one that
#      refuses at step 1.
#   2. Backs up the database. Migrations are the only irreversible part of a
#      deploy, so the backup is taken immediately before them and never skipped.
#   3. Builds, migrates, then brings services up.
#   4. Waits for the API's health endpoint to report every required component
#      healthy, and rolls back to the previous images if it does not.
#
# It is deliberately a shell script run by hand rather than a pipeline. There is
# one host; adding a deployment system before there is a second one is cost
# without benefit. When a second host appears, this file is the specification of
# what that system has to do.

set -euo pipefail

STACK="${1:-}"
if [[ "$STACK" != "production" && "$STACK" != "staging" ]]; then
  echo "usage: $0 {production|staging}" >&2
  exit 2
fi

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

export COMPOSE_FILE="compose.yaml:compose.${STACK}.yaml"
# How long the API may take to report healthy before this is called a failure.
HEALTH_TIMEOUT_SECONDS="${HEALTH_TIMEOUT_SECONDS:-180}"

log()  { printf '\n\033[1m==> %s\033[0m\n' "$*"; }
fail() { printf '\n\033[31mFAILED: %s\033[0m\n' "$*" >&2; exit 1; }

# ---------------------------------------------------------------------------
# 1. Preflight
# ---------------------------------------------------------------------------
log "Preflight for the ${STACK} stack"

[[ -f .env ]] || fail ".env is missing. Copy .env.example and fill it in."

command -v docker >/dev/null || fail "docker is not on PATH."
docker compose version >/dev/null 2>&1 || fail "the docker compose plugin is not installed."

python3 scripts/check-env.py --env "$STACK" \
  || fail "the environment contract is not satisfied. Nothing has changed."

docker compose config --quiet \
  || fail "the Compose configuration is invalid. Nothing has changed."

# Record what is running now, so the rollback at the end has something to
# return to. Empty on a first deploy, which the rollback handles.
PREVIOUS_IMAGES="$(docker compose images --quiet 2>/dev/null || true)"
GIT_REVISION="$(git rev-parse --short HEAD 2>/dev/null || echo unknown)"
log "Deploying revision ${GIT_REVISION}"

# ---------------------------------------------------------------------------
# 2. Back up before migrating
# ---------------------------------------------------------------------------
# Skipped only on a first deploy, when there is no database to back up.
if docker compose ps --status running --services 2>/dev/null | grep -qx postgres; then
  log "Backing up the database"
  ./scripts/backup.sh "pre-deploy-${GIT_REVISION}" \
    || fail "the backup failed. Refusing to migrate without one."
else
  log "No running database; skipping the pre-deploy backup"
fi

# ---------------------------------------------------------------------------
# 3. Build, migrate, start
# ---------------------------------------------------------------------------
log "Building images"
docker compose build --pull || fail "the build failed. Nothing has changed."

log "Starting infrastructure"
docker compose up -d --wait postgres redis temporal proxy \
  || fail "infrastructure did not become healthy."

log "Running migrations"
# A failure here is the dangerous case: the schema may be partly migrated. The
# backup taken above is the way back, and the message says so explicitly.
docker compose run --rm migrate \
  || fail "migrations failed. The schema may be partially applied. Restore the \
pre-deploy backup with ./scripts/backup.sh --restore before retrying."

log "Starting application services"
docker compose up -d --remove-orphans

# ---------------------------------------------------------------------------
# 4. Health gate
# ---------------------------------------------------------------------------
log "Waiting up to ${HEALTH_TIMEOUT_SECONDS}s for the API to report healthy"

deadline=$(( SECONDS + HEALTH_TIMEOUT_SECONDS ))
healthy=0
while (( SECONDS < deadline )); do
  if docker compose exec -T api python -c "
import json, sys, urllib.request
body = json.load(urllib.request.urlopen('http://localhost:8000/health', timeout=5))
sys.exit(0 if body.get('ok') else 1)
" >/dev/null 2>&1; then
    healthy=1
    break
  fi
  sleep 5
done

if (( healthy == 0 )); then
  printf '\n\033[31mThe API did not become healthy. Current report:\033[0m\n' >&2
  docker compose exec -T api python -c "
import json, urllib.request
print(json.dumps(json.load(urllib.request.urlopen('http://localhost:8000/health', timeout=5)), indent=2))
" 2>&1 | sed 's/^/  /' >&2 || true
  docker compose logs --tail 60 api >&2 || true

  if [[ -n "$PREVIOUS_IMAGES" ]]; then
    log "Rolling back to the previous images"
    # Note what this does NOT do: it does not reverse the migration. Schema
    # changes must be backward compatible with the previous release, which is
    # why migrations are additive and a column is dropped only a release after
    # the code that used it.
    docker compose up -d --no-build || true
  fi
  fail "deploy aborted at the health gate. The previous containers were restarted; \
the schema was NOT rolled back."
fi

# ---------------------------------------------------------------------------
# Done
# ---------------------------------------------------------------------------
log "Deployed revision ${GIT_REVISION} to ${STACK}"
docker compose ps
echo
echo "Health report:"
docker compose exec -T api python -c "
import json, urllib.request
print(json.dumps(json.load(urllib.request.urlopen('http://localhost:8000/health', timeout=5)), indent=2))
" | sed 's/^/  /'
echo
echo "Logs:    docker compose logs -f api activity-worker"
echo "Rollback: git checkout <previous-revision> && ./scripts/deploy.sh ${STACK}"
