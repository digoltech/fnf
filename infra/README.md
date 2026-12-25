# fnF infrastructure

What runs, why each piece cannot be dropped, and how to operate it.

The reasoning behind this shape is in [AD-2 of the architecture document](../project-documentation/ARCHITECTURE_AND_ROADMAP.md). In short: the product's defining promise is that a published workflow keeps running when the browser closes, survives a process restart during an external write, waits days for a human decision, and never repeats a logical effect. None of that is achievable inside a request and response pair, so none of these components is optional.

## The stack

| Service | Image | Why it exists | Reachable from the host? |
| --- | --- | --- | --- |
| `postgres` | `pgvector/pgvector:pg17` | State of record: definitions, access, events, runs, attempts, outbox, usage. The single transaction boundary everything else depends on. | No |
| `redis` | `redis:8.12-alpine` | Rate limits, run-status fan-out, locks. Derived state only, so it runs with persistence disabled. | No |
| `temporal` | `temporalio/auto-setup:1.29.7` | Durable timers, signals, retries, deterministic replay, worker versioning. | No |
| `temporal-ui` | `temporalio/ui:2.61.0` | Reading workflow history while debugging a run. | Dev and staging: `127.0.0.1:8233` |
| `proxy` | `ubuntu/squid:7.2-26.04_stable` | Egress control. Users supply the URLs this platform calls. | No |
| `migrate` | built from `backend/` | Runs `alembic upgrade head` once and exits. | No |
| `orchestrator-worker` | built from `backend/` | Deterministic workflow code. No I/O, no credentials. | No |
| `activity-worker` | built from `backend/` | Every network call and database write. | No |
| `api` | built from `backend/` | FastAPI, all domain packages, and the outbox dispatcher. | Dev: `127.0.0.1:8000` |
| `web` | built from `frontend/` | The Next.js studio. | Dev: `127.0.0.1:3000` |
| `caddy` | `caddy:2.11.9-alpine` | TLS and public ingress. Staging and production only. | `:80`, `:443` |
| `runner` | built from `infra/runner/` | Customer code sandbox. **Ships disabled and executes nothing.** | No |

## Networks

Three, because the trust boundaries differ.

```
                    ┌──────────────┐
   host :80 :443 ───│   frontend   │── caddy, web, api, temporal-ui
                    └──────┬───────┘
                           │
                    ┌──────┴───────────────────────────────┐
                    │  internal   (internal: true)         │
                    │  postgres  redis  temporal  migrate  │
                    │  orchestrator-worker  activity-worker│
                    │  api  proxy                          │
                    └──────────────────────┬───────────────┘
                                           │
                                    ┌──────┴──────┐
                                    │   egress    │── proxy only ──▶ internet
                                    └─────────────┘
```

`internal` is declared `internal: true`, so it has no route off the host at all. `activity-worker` is attached to that network **and nothing else**. It is the one process that acts on user-supplied URLs, so it is the one that must have no independent way out: its only path to a provider is the proxy, and the proxy only forwards to hosts named in [`proxy/allowlist.txt`](proxy/allowlist.txt). That makes the allowlist a real boundary rather than a convention a future change could quietly bypass.

## Running it

### Development

```powershell
Copy-Item .env.example .env
```

Set `POSTGRES_PASSWORD` and `APP_DB_PASSWORD` to two **different** random values, then:

```powershell
python scripts/check-env.py
```

```powershell
docker compose up -d --wait
```

The studio is at `http://127.0.0.1:3000`, the API at `http://127.0.0.1:8000`, the Temporal UI at `http://127.0.0.1:8233`.

### Staging and production

On the server, from a checkout of the revision you want deployed:

```powershell
./scripts/deploy.sh staging
```

```powershell
./scripts/deploy.sh production
```

The script validates the environment and the Compose files before touching anything, backs the database up, builds, migrates, starts, and then waits for `/health` to report every required component healthy. If it does not, it restarts the previous containers and says plainly that the **schema was not rolled back** — which is why migrations must stay backward compatible with the release before them, and why a column is dropped a release after the code that read it.

## Two database roles

Migrations and the application connect as different roles, which is load-bearing rather than tidy.

| Role | Used by | Can |
| --- | --- | --- |
| `fnf` (`POSTGRES_PASSWORD`) | Alembic, via `MIGRATION_DATABASE_URL` | Create and drop objects; owns every table |
| `fnf_app` (`APP_DB_PASSWORD`) | API and workers, via `DATABASE_URL` | Insert, select, update, delete — nothing else |

Row-level security does not apply to a table's owner unless the table also declares `FORCE ROW LEVEL SECURITY`, and never applies to a superuser. If the application connected as the owner, a missing or wrong tenant policy would fail *open*: queries would quietly return another workspace's rows and every test would pass. Connecting as a restricted role makes that same mistake fail closed. [`postgres/02-roles.sh`](postgres/02-roles.sh) creates the role; the policies themselves arrive with the Stage A schema.

Both passwords are read **only when Postgres initialises an empty data volume**. Changing them in `.env` afterwards does nothing. To rotate one on a live database:

```powershell
docker compose exec postgres psql -U fnf -d fnf -c "ALTER ROLE fnf_app WITH PASSWORD 'new-value'"
```

Then update `.env` and restart `api`, both workers and `migrate`.

## Object storage

| Stack | Backend | Notes |
| --- | --- | --- |
| Development | `filesystem` | Writes under `STORAGE_ROOT`. No container, no credentials, works without Docker. |
| Staging, production | `s3` | Any S3-compatible service. R2 needs `STORAGE_REGION=auto`; S3 needs a real region. |

Development does not emulate S3. That is a deliberate trade: an emulator is another image to pin and another failure mode to debug, and the behaviour that actually breaks in production — presigned URL generation, expiry, CORS — is only faithfully exercised against the real thing. Staging uses real storage for exactly that reason, so those paths are proven somewhere before they reach customers. [`app/storage.py`](../backend/app/storage.py) keeps both behind one interface, so code cannot come to depend on an S3 concept the filesystem backend has no answer for.

## Backups

```powershell
./scripts/backup.sh
```

```powershell
./scripts/backup.sh --list
```

```powershell
./scripts/backup.sh --verify backups/fnf-20261226T101500Z-manual.sql.gz
```

`pg_dumpall`, not `pg_dump`: it captures the `fnf` database, Temporal's two, and the roles. A restore that recreates the tables but not the `fnf_app` role produces an application that cannot connect. Temporal's databases are included because a restored application database paired with lost workflow history leaves runs the orchestrator believes are still in flight.

Two things are deliberately **not** in the backup:

- **Object storage.** R2 and S3 have their own versioning and lifecycle rules. Duplicating them here would make two sources of truth.
- **`CREDENTIAL_MASTER_KEY`.** Store it somewhere that is not the backup, or one stolen archive yields both the ciphertext and the key that opens it.

Set `BACKUP_REMOTE` to an rclone remote so backups leave the host. A backup sitting beside the database it came from protects against a bad migration, not against losing the machine.

**Run `--verify` monthly.** It replays the dump into a throwaway container and counts the tables. A backup nobody has restored is a hypothesis.

## Scheduling the backup

```sh
crontab -e
```

```
0 3 * * * cd /srv/fnf && COMPOSE_FILE=compose.yaml:compose.prod.yaml BACKUP_REMOTE=r2:fnf-backups ./scripts/backup.sh nightly >> /var/log/fnf-backup.log 2>&1
```

## Egress allowlist

Add a provider before a workflow can reach it:

```powershell
docker compose exec proxy squid -k reconfigure
```

after editing [`proxy/allowlist.txt`](proxy/allowlist.txt). Reconfigure is live — no worker restart, no dropped runs.

Every attempted egress, allowed or denied, is logged:

```powershell
docker compose logs -f proxy
```

That log is the record of what this platform called on a customer's behalf. Two denials are hard-coded above the allowlist and cannot be granted by editing it: cloud metadata (`169.254.169.254`, where every provider serves instance credentials) and the private address ranges, which is what otherwise lets a user-supplied URL reach `postgres` by service name.

## Temporal

Persisted against PostgreSQL, not `temporal server start-dev`. The pilot used the development server, whose history lives in memory — which makes the Stage A exit gate untestable, because a worker killed mid-write cannot be shown to recover if its history died with the process.

```powershell
docker compose exec temporal temporal operator cluster health --address temporal:7233
```

```powershell
docker compose exec temporal temporal workflow list --address temporal:7233
```

`auto-setup` creates and migrates its own schema on first start. Upstream describes it as a development convenience; it is used here because it is idempotent and this is one host. Moving to `temporalio/server` with `temporal-sql-tool` run as an explicit migration step is the upgrade when a second host appears.

`dynamicconfig.yaml` caps payload and history size. A workflow that trips the history ceiling is almost always a loop without an iteration cap, which is why the bounded `Loop` node is modelled as its own construct rather than as a relaxed cycle check.

## The runner

It builds, it starts only under a profile, and it executes nothing:

```powershell
docker compose --profile runner up -d runner
```

AD-8 treats it as a trust boundary rather than a scaling unit, so it is separated from day one regardless of load: `read_only`, `network_mode: none`, all capabilities dropped, a `noexec` tmpfs for its only writable path, and memory, CPU and PID ceilings. It carries real work only once isolation, network restriction, resource limits and cleanup each pass independent tests.

It exists now so that nobody later runs customer code inside an activity worker "just for now".

## What is not here yet

| Gap | Why it is acceptable now | When it stops being acceptable |
| --- | --- | --- |
| No metrics or tracing backend | Structured logs with request ids answer the Stage A questions | Once run volume makes "find the slow step" a search problem |
| No log shipping | One host, `docker compose logs` | A second host, or a retention requirement |
| `auto-setup` for Temporal | Idempotent, one host | A second host, or an upgrade that needs a reviewed schema change |
| Single Postgres, no replica | Backups cover the recovery objective that has been agreed | Once a recovery objective is actually set — see section 9 of the architecture document |
| No alerting | A person runs the deploy and reads the health gate | Paid customers |
