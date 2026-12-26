# Eight-week sprint plan

Four contributors, four two-week sprints, starting from delivered UI/UX designs. This plan supersedes [SPRINTS.md](./SPRINTS.md) for the current team composition; that document remains the six-phase reference backlog. An aggressive alternative — the AI developer splitting into backend work, on eight-hour days — is costed in [SPRINT_PLAN_8_WEEKS_STRETCH.md](./SPRINT_PLAN_8_WEEKS_STRETCH.md); use this document for commitments outside the team and that one to see the ceiling. Architecture decisions referenced here (AD-1 to AD-9, defects D1 to D5, stages A to F) are defined in [ARCHITECTURE_AND_ROADMAP.md](./ARCHITECTURE_AND_ROADMAP.md).

## 1. What these eight weeks deliver, and what they do not

**Stated honestly up front, because the plan is worthless otherwise.** Four people over two months is 816 planned hours. The full product is 27 modules and 284 feature flows; Stage A alone — the execution spine — is a larger body of work than this budget. No schedule makes all of it land in eight weeks.

What this plan does deliver is a **complete, production-shaped vertical slice**: a user signs in, builds a workflow on the canvas from real node definitions, connects a real external account, publishes an immutable version, receives a live webhook, watches the run execute durably, inspects every step, recovers from a mid-write failure without duplicating the effect, and imports an existing n8n workflow. That is a defensible private beta and it proves the architecture.

**Explicitly out of scope for these eight weeks:** agents and digital employees (M10, M17), marketplace and embedded SDK (M19, M23), agency and white-label (M18), browser and desktop automation (M15, M20), process mining (M11), document intelligence (M16), omnichannel (M22), industry bundles (M27), mobile (M26), customer code execution (AD-8 ships disabled), SSO/SCIM, and the connector catalog beyond the four listed in Sprint 3. Section 8 states what remains.

Treat every hour figure as an estimate to be replaced by measured velocity after Sprint 1.

## 2. Capacity model

| | Per person | Four people |
| --- | --- | --- |
| Working days | 40 | 160 |
| Hours per day | 6 | — |
| Gross hours | 240 | 960 |
| Planned hours | 204 | 816 |
| Contingency | 36 | 144 |

Per sprint: 51 planned hours per person, 9 hours contingency. Contingency is not pre-allocated; it absorbs defects, review cycles and discovery. A sprint that consumes contingency before its final day is a scope signal, not a work-harder signal.

## 3. Roles

| Code | Role | Ownership |
| --- | --- | --- |
| BE | Backend engineer | Data model, API, Temporal interpreter, publishing, reliability |
| FE | Frontend engineer | Next.js application, canvas, inspector, run console, implementing the delivered designs |
| AI | AI developer | Model gateway, workflow assistant, connectors and OAuth, importer mapping, evaluations |
| PM | Project manager, delivery and QA | Scope, CI and environments, acceptance verification, security review, release |

Two notes on this split. The AI developer is deliberately loaded with connector and integration work in Sprints 1 and 3 — a pure AI brief would leave that role idle for the first month while the spine is built, and connector work is the closest adjacent skill. The project manager here is a working delivery lead who owns CI, staging, QA and the release, not a coordinator; a team this small cannot afford a non-building fourth seat.

**If the team is three rather than four**, drop the PM seat, move CI and environments to BE, move acceptance verification and Playwright journeys to FE, and move security review to AI. Then remove Sprint 4 entirely and finish at the Sprint 3 gate — the reliability demonstration — because 612 hours does not reach beta readiness.

## 4. Standing assumptions

1. UI/UX designs are delivered, approved and complete for every screen in this plan before day 1. A design question raised mid-sprint is a blocker, not a task.
2. The four decisions in Section 9 of the architecture document — hosting region, identity provider, managed or self-hosted Temporal, retention policy — are settled before day 1. They gate Sprint 1 and cannot be deferred.
3. Authorized test accounts for Google and an SMTP provider exist before Sprint 3.
4. The pilot's saved workflows, published versions and run history are preserved through the data model migration.

## 5. Working agreement

| Item | Rule |
| --- | --- |
| Sprint length | Two weeks, demo on the final afternoon |
| Ceremonies | 15-minute daily standup; 2-hour planning at sprint start; 1-hour retrospective after demo |
| Branching | Short-lived branches from `main`, review required, no direct pushes |
| CI gates | Ruff, Pyright, Pytest, TypeScript, Playwright, Alembic upgrade, contract drift check — all green to merge |
| Definition of ready | Acceptance criteria written, design linked, dependencies landed |
| Definition of done | Merged, migrations applied on staging, acceptance scenario passes, contracts regenerated |
| Contracts | Python Pydantic is the source; the TypeScript client is generated in CI (AD-6) |

---

## Sprint 1 · Weeks 1–2 · Foundations and contracts

**Goal.** Correct the five blocking defects in the pilot data model and establish the single node contract that the editor, validator and worker all consume. Nothing user-visible ships this sprint beyond the application shell, and that is intentional — every screen built on the old model would be rebuilt.

### Backend — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 1.1 | Data model and migrations: tenancy, workflow, draft revision, published version, deployment, trigger, accepted event, run, step attempt, run event, outbox, connection. Row-level security with a restricted application role; tenant-scoped unique constraints. Pilot data preserved. | 16 |
| 1.2 | Convert to asynchronous SQLAlchemy and asynchronous handlers (resolves D5) | 10 |
| 1.3 | Node contract v1 in typed Python, emitting JSON Schema for the editor and a typed interface for the worker (AD-5) | 14 |
| 1.4 | Item-collection value model replacing the scalar `Value`; update graph validator, allow port fan-out (resolves D1, D2, D3) | 11 |

### Frontend — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 1.5 | Application shell from the delivered designs: navigation, workspace and project switcher, themes, responsive layout | 12 |
| 1.6 | Design system build-out into Tailwind and shadcn/ui: dialogs, forms, menus, status indicators, errors conveyed by text as well as colour | 14 |
| 1.7 | React Flow canvas base: drag, connect, select, zoom, pan, minimap, duplicate, delete | 16 |
| 1.8 | Data layer: TanStack Query, Zustand editor store, client regeneration script, consistent error surface | 9 |

### AI developer — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 1.9 | Model gateway through LiteLLM: approved models, structured JSON output, per-workspace token, cost and latency logging | 14 |
| 1.10 | Node registry to prompt-context builder — the assistant may reference only registered nodes and operations | 12 |
| 1.11 | Evaluation dataset: twenty valid and invalid graph examples with an automated harness and a pass-rate report | 13 |
| 1.12 | HTTP connector spike against the node contract: request shape, response mapping, structured errors | 12 |

### Project manager — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 1.13 | Scope lock, per-sprint acceptance criteria, risk register, decision log for Section 9 items | 10 |
| 1.14 | CI pipeline: Ruff, Pyright, Pytest, TypeScript, Playwright, Alembic upgrade, contract drift failure | 12 |
| 1.15 | Staging environment: VPS, Compose, **persisted Temporal replacing development mode**, database backups | 14 |
| 1.16 | QA plan, synthetic test data, standups, demo preparation | 15 |

**Sprint 1 acceptance.** Two accounts hold isolated workspaces; the second cannot read the first's graph. One node is declared once in Python and its form renders in React Flow from the generated schema without hand-written field code. Alembic upgrades cleanly from the pilot schema with existing workflows intact. Staging runs persisted Temporal.

**Risk.** Task 1.1 is the critical path for every subsequent sprint. If it slips past day 7, cut 1.12 and 2.12 to protect it.

---

## Sprint 2 · Weeks 3–4 · Interpreter and editor

**Goal.** A draft becomes a published version and executes on Temporal, with the result visible. First end-to-end path.

### Backend — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 2.1 | Temporal interpreter: deterministic traversal in workflow code, all I/O in activities, activity dispatch by node kind (AD-3) | 16 |
| 2.2 | Node implementations: Manual, Set, IF, Wait, HTTP | 14 |
| 2.3 | Draft and publish lifecycle: immutable version, revision conflict detection, version pinned at run acceptance | 11 |
| 2.4 | Run projection: step attempt and run event tables, status transitions, searchable history | 10 |

### Frontend — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 2.5 | Node inspector with schema-driven forms generated from the node contract | 16 |
| 2.6 | Mapping and expressions v1: select fields from a prior step's output, preview resolved values | 14 |
| 2.7 | Workflow library: list, create, rename, duplicate, archive, restore, search | 10 |
| 2.8 | Validation surfacing: block invalid ports and missing values, report at the affected node | 11 |

### AI developer — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 2.9 | Prompt to draft: generate a graph constrained to the registry, validate before returning, report missing connections | 16 |
| 2.10 | Assistant endpoint and streaming contract, clarification turns | 10 |
| 2.11 | Evaluation run against 1.11; publish valid-graph rate and failure taxonomy | 10 |
| 2.12 | Next-node suggestion prototype ranked from the registry | 15 |

### Project manager — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 2.13 | Sprint 1 acceptance verification, defect triage, regression tracking | 12 |
| 2.14 | Playwright journeys: publish, run, inspect both branches | 14 |
| 2.15 | Staging deployment cadence, release notes, migration rehearsal | 10 |
| 2.16 | Stakeholder demo, backlog regrooming against measured velocity | 15 |

**Sprint 2 acceptance.** Publish a draft and run it; both branches of a condition are inspectable. Save a later draft and confirm the earlier run retains its original version. A broken connection is rejected before execution. An AI-generated draft that references an unregistered node is refused rather than saved.

---

## Sprint 3 · Weeks 5–6 · Triggers, connections and reliability

**Goal.** A real external event produces a real external action, recorded durably and recoverable without repeating the effect. This is the sprint that proves the product thesis.

### Backend — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 3.1 | Webhook gateway: separate test and live endpoints, signature verification on the raw body, timestamp checks, body size limit, deduplication by stable source key | 14 |
| 3.2 | Outbox and dispatcher: event, run and pending start committed together; retry with a stable workflow ID after an outage | 13 |
| 3.3 | Connections and credentials: envelope encryption, resolution inside the activity only, permission re-checked at resolve time, revocation (AD-7) | 14 |
| 3.4 | Schedules through Temporal Schedules: time zone, overlap policy, one run per occurrence | 10 |

### Frontend — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 3.5 | Run console: active, waiting, failed and historical runs; run detail with per-step inputs and outputs | 16 |
| 3.6 | Live run status over WebSocket, reconnect from a saved event sequence, operator cancel | 12 |
| 3.7 | Connections UI: create, test, status, dependent nodes, reconnect prompt on expiry | 12 |
| 3.8 | Trigger configuration screens: manual, webhook with test and live URLs, schedule | 11 |

### AI developer — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 3.9 | OAuth connection flow for one provider: minimum scopes, callback state validation, serialized token refresh | 14 |
| 3.10 | Connectors: hardened HTTP, SMTP, Google Sheets, Telegram | 16 |
| 3.11 | Outbound egress proxy: block private, loopback and metadata destinations; recheck redirects and resolved addresses | 11 |
| 3.12 | Connector test suite: expired tokens, pagination, duplicate events, partial errors, provider outage | 10 |

### Project manager — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 3.13 | **Reliability acceptance suite** — the three gate tests below, automated | 16 |
| 3.14 | Load smoke with k6; measure queue delay and time to first activity | 10 |
| 3.15 | Security review: secret handling, log redaction, tenant isolation tested under the restricted database role | 14 |
| 3.16 | Beta onboarding material, demo | 11 |

**Sprint 3 acceptance — the Stage A exit gate.** All three must pass:

1. The same webhook delivered twice while the dispatcher is down produces **one** logical run and returns the existing run ID.
2. A worker killed between an accepted provider write and its recorded response produces **no duplicate** after recovery; the run either confirms the remote result or pauses for a reviewer.
3. A run in flight when a new version is published **completes on its original version**; new events enter the new version.

If this gate does not pass, Sprint 4 does not start. Extend Sprint 3 and cut from Sprint 4 instead, because everything after this is breadth on an unproven spine.

---

## Sprint 4 · Weeks 7–8 · Simulation, import and beta readiness

**Goal.** Make the slice testable, migratable and operable, then cut over to private beta.

### Backend — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 4.1 | Simulation lab: pinned fixtures and mocks, external writes stubbed by default, explicit confirmation for a live test | 14 |
| 4.2 | Plans, quotas and admission control; usage ledger with one billable event per eligible logical run | 12 |
| 4.3 | Failure policy: retry with backoff, error routes, cancellation, manual intervention, failure notification | 13 |
| 4.4 | Backup and restore drill, retention jobs, operator runbook | 12 |

### Frontend — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 4.5 | Simulation and test lab UI with output comparison against a pinned version | 14 |
| 4.6 | n8n import wizard: upload, mapping report, unresolved nodes, reconnect prompts | 12 |
| 4.7 | Dashboard and analytics views: run volume, success rate, failure reasons | 12 |
| 4.8 | Polish pass: accessibility, empty states, error states, reduced-motion, loading behaviour | 13 |

### AI developer — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 4.9 | n8n importer mapping engine: node translation table, direct-mapping ratio, unresolved node report | 16 |
| 4.10 | AI task node (classify and extract) with typed output schema validation and a low-confidence review path | 13 |
| 4.11 | Model budget enforcement and cost reporting data | 10 |
| 4.12 | Evaluation regression run and published report | 12 |

### Project manager — 51 hours

| # | Task | Hours |
| --- | --- | --- |
| 4.13 | Full regression across all four sprints, acceptance sign-off | 16 |
| 4.14 | Private beta cutover: monitoring, alerting, on-call rota, incident path | 12 |
| 4.15 | Documentation: operator runbook, known limits, support handling | 11 |
| 4.16 | Beta review, metrics baseline, next-quarter backlog | 12 |

**Sprint 4 acceptance.** A supported n8n workflow imports into a private draft with a visible mapping ratio and unresolved-node list. A simulated run against fixtures blocks all external writes and compares outputs with a pinned version. A quota rejects a run beyond plan limits. A restore drill completes against documented recovery targets.

---

## 6. Dependency map

| Depends on | Blocked work |
| --- | --- |
| 1.1 data model | Everything from Sprint 2 onward |
| 1.3 and 1.4 node contract | 2.1, 2.2, 2.5, 2.9, 3.10 |
| 2.1 interpreter | 3.1, 3.2, 3.4, 4.1, 4.3 |
| 3.3 connections | 3.9, 3.10 |
| 3.2 outbox | 3.13 gate tests |
| Section 9 architecture decisions | 1.1, 1.15 |

The critical path runs 1.1 → 1.3/1.4 → 2.1 → 3.2 → 3.13. Protect it; everything else can slip a sprint.

## 7. Risk register

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Data model migration overruns Sprint 1 | Cascades to all sprints | Cut 1.12 and 2.12 first; keep 1.1 single-owner |
| Reliability gate fails in Sprint 3 | Beta is not credible | Extend Sprint 3, cut 4.6, 4.7, 4.10 |
| Provider test accounts unavailable | 3.9, 3.10 stall | Secure accounts before Sprint 2 ends; fixtures as fallback |
| UI/UX designs incomplete | Frontend idles | Assumption 1; escalate same day |
| AI drafting quality below useful threshold | 2.9 ships disabled | 1.11 evaluation set gives an early signal in Sprint 1 |
| Four roles, one shared codebase | Merge contention | Package boundaries per AD-1; short branches |

## 8. What remains after week 8

The slice is beta-ready. The product is not finished. Remaining, in the sequence of the roadmap document:

- **Stage C completion** — OpenAPI importer, OAuth breadth, the connector catalog beyond four providers, forms and chat triggers.
- **Stage D completion** — subscriptions and reconciliation, full entitlements, customer-facing analytics, templates library.
- **Stage E** — agents, approvals and human tasks, document intelligence, model governance, industry bundles.
- **Stage F** — agency and white-label, marketplace, embedded SDK, browser and desktop automation, process mining.
- **Deferred platform work** — customer code execution with verified isolation, SSO and SCIM, mobile.

Against the roadmap's estimate of nine to fifteen months for R1 with four to six engineers, these eight weeks cover the first two to three months of that range. Plan the next quarter from Sprint 4's measured velocity rather than from these figures.
