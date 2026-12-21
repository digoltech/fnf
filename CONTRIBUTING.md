# Working agreement

1. Read [the onboarding guide](docs/ONBOARDING.md) and pick a numbered task from [the sprint board](docs/SPRINTS.md). Check which parts already exist before estimating the remaining work.
2. Create an issue and branch, for example `git switch -c feat/2-6-filter`. Keep a single acceptance scenario per PR. Use a draft PR to agree on API shape before changing both ends.
3. Use Python 3.13 with uv and Node 24 with pnpm 11.25.0. Commit both lockfiles. Use synthetic examples only.
4. In backend, run `uv run ruff format app tests export.py`, `uv run ruff check app tests export.py`, `uv run pyright` and `uv run pytest -q`. For schema changes run `uv run python export.py`, then `pnpm generate` in frontend. Inspect the generated diff.
5. For DB changes edit app/db.py, run `uv run alembic revision --autogenerate -m "describe change"` against an up-to-date local DB, review both directions, and test on a disposable database.
6. In frontend run `pnpm typecheck`, `pnpm build` and `pnpm test`. Stop native dev servers first. Install Chromium once using `pnpm exec playwright install chromium`.
7. Request technical lead review. Record which checks ran, any mocks and remaining risks. Merge after CI passes. Never commit a local account database or copy API keys into the issue tracker.
