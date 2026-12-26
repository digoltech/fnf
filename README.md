# fnF · workflow automation starter

A working local development template for the fnF team. Start with one lead-routing workflow, then implement the [six-phase plan](docs/SPRINTS.md). This is a starter for a private repository. It is not a public SaaS release.

**Start here** · [Intern assignments](docs/ONBOARDING.md) · [Architecture](docs/ARCHITECTURE.md) · [Task hours](docs/tasks.csv) · [Product backlog](docs/FEATURES.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

## 1. Put this folder on GitHub

Extract the ZIP. Open a terminal in the fnF directory containing this README, .github, backend and frontend. Create an empty private repository on GitHub without adding a README or license. Replace YOUR_ORG with your user or organization name.

```sh
git init -b main
git add .
git status --short
git commit -m "Initialize fnF workflow automation starter"
git remote add origin https://github.com/YOUR_ORG/fnF.git
git push -u origin main
```

Check that hidden files such as .github and .gitignore are present. Invite collaborators, review Actions permissions, and require review on main. Clone the repository for each intern. Git keeps the directory structure and hidden files. Uploading the ZIP itself as a single file will not unpack it on GitHub.

## 2. Quick start without Docker or API keys

Install Git, Node.js 24 with npm, uv, and Python 3.13. Run the commands in PowerShell, macOS Terminal or Linux. uv can install Python. Only the first setup needs package downloads.

**Terminal A** from the repository root

```sh
cd backend
uv python install 3.13
uv sync --frozen
uv run alembic upgrade head
uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Terminal B** from the repository root

```sh
cd frontend
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm dev
```

Open [the studio](http://127.0.0.1:3000), [API health](http://127.0.0.1:8000/health) and [OpenAPI docs](http://127.0.0.1:8000/docs). No .env file is required for this route. Stop servers with Ctrl+C. The ignored backend/fnf.db keeps local accounts and samples. If PowerShell blocks scripts, use npm.cmd and pnpm.cmd.

## 3. Run the first workflow

1. Register a username (letters, digits, underscores or hyphens) and a new local test password of at least 10 characters. Use synthetic data only.
2. Inspect the Lead triage graph. Select Check priority to see the rule. The upper connector is Yes and the lower one is No.
3. In Test, click **Publish & run** with the supplied high priority input. Expect a simulated sales notification. Nothing is sent externally.
4. Change the input to `{"priority":"low"}` and run again. The final status is follow-up. Inspect both snapshots under Runs.
5. Try Draft assistant with `tier=gold`. In offline mode this changes the condition on a fixed template. Test it with `{"tier":"gold"}`. It is not a language model. Save current changes before opening another draft or template.
6. Drag nodes or add a step. Select an edge and press Backspace to remove it, then drag between ports. Every step must be reachable. Save validates the graph. Cycles and missing branches are rejected.

## 4. Alternative full local stack

Use Docker Desktop with Compose v2 or Docker Engine with the Compose plugin. Stop the native servers first. From the repository root copy .env.example to .env with `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` in a Unix shell. Replace POSTGRES_PASSWORD with a random alphanumeric password before the first start.

```sh
docker compose config --quiet
docker compose up --build -d
docker compose ps -a
docker compose logs -f api worker
```

The migration service exits successfully once. Wait for the API and worker to be ready. Use [the studio](http://127.0.0.1:3000) and [Temporal UI](http://127.0.0.1:8233). The health response should report temporal. Register a new account because this stack uses a separate PostgreSQL database. Redis is currently used for connectivity checks. Temporal runs in ephemeral development mode. Do not expose it outside localhost. Stop with `docker compose down`. Keep the database volume and original password between restarts.

## 5. Optional AI provider

Native mode reads backend/.env. Copy backend/.env.example there, set AI_MODEL, AI_URL and AI_KEY, then restart the API. AI_URL is the base endpoint including /v1 for an OpenAI-compatible chat service such as a configured LiteLLM proxy. Use a model that supports JSON object output. The backend sends prompt text and the graph schema. Clear AI_MODEL for offline operation. For Compose, explicitly pass these three settings to api using an untracked local override. Never use them in frontend variables.

## 6. Tests and contracts

Stop both servers before running browser tests. From the project root run the following in sequence.

```sh
cd backend
uv run pytest -q
uv run ruff check app tests export.py
uv run pyright
uv run python export.py
cd ../frontend
pnpm generate
pnpm typecheck
pnpm build
pnpm exec playwright install chromium
pnpm test
```

Playwright starts both services, uses backend/e2e.db and exercises both branches. On Linux CI use `pnpm exec playwright install --with-deps chromium`. Automatic checks are in .github/workflows/ci.yml. Regenerate API contracts whenever models or routes change. The browser uses the generated graph types and a small fetch wrapper. API writes require the X-FnF header set to 1 plus the session cookie on protected routes.

## Project map

| Path | Contents |
| --- | --- |
| frontend/app, components, lib | Next.js App Router, TypeScript, React Flow, Tailwind CSS, shadcn configuration, Zustand, Zod and TanStack Query |
| backend/app | FastAPI, Pydantic, session auth, SQLAlchemy, graph interpreter, Temporal worker and AI adapter |
| backend/migrations, tests | Alembic schema and Python regression tests |
| contracts, examples | Generated OpenAPI, graph schema, lead graph and sample input |
| docs, scripts | Engineering guides, backlog and hour checker |
| infra, compose.yaml | Local, staging and production stacks: PostgreSQL with pgvector, Redis, persisted Temporal, egress proxy, Caddy ingress and the disabled code runner. See [infra/README.md](infra/README.md) |
| scripts | Deploy, backup and environment-contract checks |
| .github | CI, issue templates and PR checklist |

## Common setup problems

- Missing table or database errors: run the Alembic upgrade inside backend. Use the same configured database for migration and API.
- API unavailable: check the health URL and both terminals. Native Next.js proxies to 127.0.0.1:8000. Restart Next.js after changing frontend/.env.local. Rebuild after changing the target for a production build.
- Temporal error: inspect worker and temporal logs, confirm the fnf-pilot queue has a polling worker and wait for server startup.
- Missing Playwright browser: install Chromium as above. A custom Chromium executable can be specified through CHROMIUM_PATH.
- A rejected save usually means a disconnected node, duplicate output, incomplete condition or stale revision. Check the error, then reload the saved draft if needed.

The existing starter uses local password sessions and one private library per user. Shared organizations, real external actions, billing, arbitrary code execution and production deployment are intentionally unfinished. Review SECURITY.md before adding any real account or data.
