#!/usr/bin/env bash
#
# Back up and restore the fnF database.
#
#   ./scripts/backup.sh                      # timestamped backup
#   ./scripts/backup.sh pre-deploy-a1b2c3d   # labelled backup
#   ./scripts/backup.sh --list
#   ./scripts/backup.sh --restore <file>
#   ./scripts/backup.sh --verify <file>
#
# Scope: PostgreSQL only. Temporal's own databases live in the same cluster and
# are included, because a database restored without its matching workflow
# history produces runs that the orchestrator believes are still in flight.
#
# Not covered here, deliberately:
#   - Object storage. R2 and S3 have their own versioning and lifecycle rules;
#     duplicating them in a shell script makes two sources of truth.
#   - CREDENTIAL_MASTER_KEY. It must be stored somewhere that is NOT this
#     backup, or a single stolen backup yields both the ciphertext and its key.
#
# A backup nobody has restored is a hypothesis. --verify restores into a
# throwaway container and counts the tables, so the hypothesis can be tested
# without touching the running database. Do it monthly.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

BACKUP_DIR="${BACKUP_DIR:-${REPO_ROOT}/backups}"
RETAIN_DAYS="${RETAIN_DAYS:-14}"
: "${COMPOSE_FILE:=compose.yaml}"
export COMPOSE_FILE

log()  { printf '\n\033[1m==> %s\033[0m\n' "$*"; }
fail() { printf '\033[31mFAILED: %s\033[0m\n' "$*" >&2; exit 1; }

postgres_env() {
  # POSTGRES_PASSWORD is read from .env rather than passed on the command line,
  # where it would be visible in the host's process list.
  [[ -f .env ]] || fail ".env is missing."
  # shellcheck disable=SC1091
  set -a; source .env; set +a
  [[ -n "${POSTGRES_PASSWORD:-}" ]] || fail "POSTGRES_PASSWORD is not set in .env."
}

running_postgres() {
  docker compose ps --status running --services 2>/dev/null | grep -qx postgres
}

# ---------------------------------------------------------------------------
# List
# ---------------------------------------------------------------------------
if [[ "${1:-}" == "--list" ]]; then
  [[ -d "$BACKUP_DIR" ]] || fail "no backups in ${BACKUP_DIR}."
  ls -lh "$BACKUP_DIR"/*.sql.gz 2>/dev/null || fail "no backups in ${BACKUP_DIR}."
  exit 0
fi

# ---------------------------------------------------------------------------
# Restore
# ---------------------------------------------------------------------------
if [[ "${1:-}" == "--restore" ]]; then
  ARCHIVE="${2:-}"
  [[ -f "$ARCHIVE" ]] || fail "usage: $0 --restore <file.sql.gz>"
  postgres_env
  running_postgres || fail "postgres is not running. Start it with: docker compose up -d postgres"

  cat <<WARNING

  This REPLACES the contents of the running database with ${ARCHIVE}.
  Everything written since that backup will be gone.

  Stop the application first, or it will write into a half-restored schema:
      docker compose stop api activity-worker orchestrator-worker

WARNING
  read -r -p "  Type the word restore to continue: " confirmation
  [[ "$confirmation" == "restore" ]] || fail "cancelled."

  log "Restoring ${ARCHIVE}"
  # --clean --if-exists is baked into the dump below, so this drops and
  # recreates each object as it goes.
  gunzip -c "$ARCHIVE" \
    | docker compose exec -T -e PGPASSWORD="$POSTGRES_PASSWORD" postgres \
        psql -v ON_ERROR_STOP=1 --username fnf --dbname postgres \
    || fail "the restore failed. The database is in an unknown state."

  log "Restored. Start the application and check its health:"
  echo "  docker compose up -d && docker compose exec api python -c \\"
  echo "    \"import json,urllib.request;print(json.load(urllib.request.urlopen('http://localhost:8000/health')))\""
  exit 0
fi

# ---------------------------------------------------------------------------
# Verify
# ---------------------------------------------------------------------------
if [[ "${1:-}" == "--verify" ]]; then
  ARCHIVE="${2:-}"
  [[ -f "$ARCHIVE" ]] || fail "usage: $0 --verify <file.sql.gz>"
  postgres_env

  log "Restoring ${ARCHIVE} into a throwaway container"
  CONTAINER="fnf-backup-verify-$$"
  trap 'docker rm -f "$CONTAINER" >/dev/null 2>&1 || true' EXIT

  docker run -d --name "$CONTAINER" \
    -e POSTGRES_USER=fnf -e POSTGRES_DB=fnf \
    -e POSTGRES_PASSWORD="$POSTGRES_PASSWORD" \
    pgvector/pgvector:pg17 >/dev/null

  for _ in $(seq 1 30); do
    if docker exec "$CONTAINER" pg_isready -U fnf -d fnf >/dev/null 2>&1; then break; fi
    sleep 2
  done
  docker exec "$CONTAINER" pg_isready -U fnf -d fnf >/dev/null 2>&1 \
    || fail "the throwaway database never became ready."

  # The extensions are created by the init scripts, which do not run here.
  docker exec -i -e PGPASSWORD="$POSTGRES_PASSWORD" "$CONTAINER" \
    psql -q --username fnf --dbname fnf \
    -c 'CREATE EXTENSION IF NOT EXISTS vector; CREATE EXTENSION IF NOT EXISTS pgcrypto; CREATE EXTENSION IF NOT EXISTS pg_trgm;' \
    >/dev/null 2>&1 || true

  gunzip -c "$ARCHIVE" \
    | docker exec -i -e PGPASSWORD="$POSTGRES_PASSWORD" "$CONTAINER" \
        psql -q --username fnf --dbname postgres >/dev/null 2>&1 \
    || fail "the dump did not replay cleanly. This backup is not usable."

  TABLES="$(docker exec -e PGPASSWORD="$POSTGRES_PASSWORD" "$CONTAINER" \
    psql -tAX --username fnf --dbname fnf \
    -c "SELECT count(*) FROM information_schema.tables WHERE table_schema='public'")"

  [[ "${TABLES:-0}" -gt 0 ]] || fail "the dump replayed but produced no tables."
  log "Verified: ${TABLES} tables replayed cleanly from ${ARCHIVE}"
  exit 0
fi

# ---------------------------------------------------------------------------
# Back up
# ---------------------------------------------------------------------------
LABEL="${1:-manual}"
postgres_env
running_postgres || fail "postgres is not running. Start it with: docker compose up -d postgres"

mkdir -p "$BACKUP_DIR"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
# Written to a .partial name and renamed on success, so a backup interrupted
# halfway through is never mistaken for a complete one.
TARGET="${BACKUP_DIR}/fnf-${STAMP}-${LABEL}.sql.gz"
PARTIAL="${TARGET}.partial"

log "Dumping all databases to ${TARGET}"
# pg_dumpall rather than pg_dump: it covers the fnf database, Temporal's two,
# and the roles. A restore that recreates tables but not the restricted fnf_app
# role leaves an application that cannot connect.
if ! docker compose exec -T -e PGPASSWORD="$POSTGRES_PASSWORD" postgres \
     pg_dumpall --username fnf --clean --if-exists | gzip -9 > "$PARTIAL"; then
  rm -f "$PARTIAL"
  fail "pg_dumpall failed."
fi

# A gzip of an empty or truncated stream still writes a file, so check it is
# readable before declaring success.
gunzip -t "$PARTIAL" 2>/dev/null || { rm -f "$PARTIAL"; fail "the dump is not a valid gzip stream."; }
mv "$PARTIAL" "$TARGET"

SIZE="$(du -h "$TARGET" | cut -f1)"
log "Wrote ${TARGET} (${SIZE})"

# ---------------------------------------------------------------------------
# Retention and off-host copy
# ---------------------------------------------------------------------------
if [[ -n "${BACKUP_REMOTE:-}" ]]; then
  # A backup on the same host as the database it came from protects against a
  # bad migration, not against losing the host. BACKUP_REMOTE is any rclone
  # remote, for example r2:fnf-backups.
  if command -v rclone >/dev/null; then
    log "Copying to ${BACKUP_REMOTE}"
    rclone copy "$TARGET" "$BACKUP_REMOTE" || fail "the off-host copy failed."
  else
    echo "  warning: BACKUP_REMOTE is set but rclone is not installed; the backup is local only." >&2
  fi
else
  echo "  warning: BACKUP_REMOTE is unset. This backup lives on the same host as the database." >&2
fi

DELETED="$(find "$BACKUP_DIR" -name 'fnf-*.sql.gz' -mtime "+${RETAIN_DAYS}" -print -delete | wc -l)"
(( DELETED > 0 )) && log "Removed ${DELETED} backup(s) older than ${RETAIN_DAYS} days"

echo
echo "Verify it:  ./scripts/backup.sh --verify ${TARGET}"
echo "Restore it: ./scripts/backup.sh --restore ${TARGET}"
exit 0
