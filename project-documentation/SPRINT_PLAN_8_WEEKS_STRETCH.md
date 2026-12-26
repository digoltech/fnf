# Eight-week sprint plan — stretch variant

An aggressive alternative to [SPRINT_PLAN_8_WEEKS.md](./SPRINT_PLAN_8_WEEKS.md), built on two changes: the AI developer splits their time between backend and AI work, and the team runs eight-hour days instead of six. Architecture references (AD-1 to AD-9, defects D1 to D5, stages A to F) are defined in [ARCHITECTURE_AND_ROADMAP.md](./ARCHITECTURE_AND_ROADMAP.md).

**This plan assumes everything goes right.** No sick days, no design rework, no provider surprises, no failed reliability gate, no holidays. It is a ceiling, not a forecast. Section 8 states the probability honestly and Section 9 gives the cut order for when it slips. Use the baseline plan for commitments to anyone outside the team; use this one to see what the ceiling actually is.

## 1. What changes, and what that really buys

| | Baseline | Stretch |
| --- | --- | --- |
| Hours per day | 6 | 8 |
| Planned hours per person | 204 | 288 |
| Team planned hours | 816 | 1,152 |
| Backend-capable hours | 204 | 576 |
| Frontend hours | 204 | 288 |

The important number is the third row. Reallocating the AI developer does not add hours to the project; it moves them onto the critical path. Backend capacity goes up 2.8×, and that is why more lands.

**The consequence nobody expects: frontend becomes the bottleneck.** Tanvir alone now has 288 hours to build roughly forty-five screens — canvas, inspector, run console, connections, triggers, simulation lab, import wizard, approvals inbox, templates, analytics, settings. That is about six hours per screen including review, with zero rework. Backend will finish features the frontend cannot surface. Plan for that: Rahil absorbs frontend QA and the simpler settings screens, and every screen reuses the delivered design system rather than solving layout per page.

**Calendar note.** Eight weeks from early January lands in early March and contains at least two public holidays in most regions. The 1,152 figure already assumes those are worked or made up.

## 2. Roles

| Person | Role | Ownership |
| --- | --- | --- |
| **Sima** | Backend developer — platform | Data model, API, tenancy, publishing, connections, quotas, billing |
| **Tahir** | Backend and AI developer | Interpreter, worker pools, connectors and OAuth in Sprints 1–3; model gateway, assistant, importer and retrieval in Sprints 2–4 |
| **Tanvir** | Frontend developer | Every screen. The bottleneck — see Section 1. |
| **Rahil Vahora** | Project manager, delivery and QA | CI, environments, acceptance verification, security review, release, frontend overflow |

Per sprint: 72 planned hours per person, 8 hours contingency. Totals and the live tracker are in [SPRINT_PLAN_8_WEEKS_STRETCH.xlsx](./SPRINT_PLAN_8_WEEKS_STRETCH.xlsx).

Tahir's split matters for sequencing: he is a backend engineer for the first three weeks and an AI engineer for the last three, with an overlap in the middle. Do not schedule AI work against him in Sprint 1, and do not schedule interpreter work against him in Sprint 4.

## 3. Sprint 1 · Weeks 1–2 · Spine, doubled

**Goal.** Finish in two weeks what the baseline plan spends two sprints on: data model, node contract, interpreter skeleton, and the canvas.

### Sima · Backend — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 1.1 | Data model and migrations: tenancy, workflow, draft, version, deployment, trigger, event, run, step attempt, run event, outbox, connection. Row-level security, tenant-scoped constraints, pilot data preserved. | 20 |
| 1.2 | Asynchronous SQLAlchemy and handlers (resolves D5) | 10 |
| 1.3 | Node contract v1 in typed Python, emitting editor schema and worker interface (AD-5) | 14 |
| 1.4 | Tenancy and role enforcement on every project-scoped operation | 14 |
| 1.5 | Draft and publish lifecycle: immutable versions, revision conflict | 14 |

### Tahir · Backend and AI — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 1.6 | Item-collection value model, validator rewrite, port fan-out (resolves D1, D2, D3) | 14 |
| 1.7 | Temporal interpreter skeleton: deterministic traversal, activity dispatch (AD-3) | 18 |
| 1.8 | Activity worker pools and task queues for connectors, AI and files | 12 |
| 1.9 | Model gateway through LiteLLM: approved models, JSON output, token and cost logging | 16 |
| 1.10 | Evaluation harness and twenty valid/invalid graph examples | 12 |

### Tanvir · Frontend — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 1.11 | Application shell from delivered designs: navigation, workspace and project switcher, themes | 12 |
| 1.12 | Design system build-out in Tailwind and shadcn/ui | 16 |
| 1.13 | React Flow canvas: drag, connect, select, zoom, pan, minimap, duplicate, delete | 18 |
| 1.14 | Data layer: TanStack Query, Zustand editor store, generated client | 10 |
| 1.15 | Workflow library: list, create, rename, duplicate, archive, search | 16 |

### Rahil Vahora · Project manager — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 1.16 | CI pipeline with contract drift failure | 12 |
| 1.17 | Staging: VPS, Compose, **persisted Temporal**, database backups | 14 |
| 1.18 | Scope lock, acceptance criteria, risk register, decision log | 10 |
| 1.19 | QA plan, synthetic data, Playwright harness | 16 |
| 1.20 | Release process and migration rehearsal | 10 |
| 1.21 | Demo and regroom | 10 |

**Gate.** A node declared once in Python renders its form in React Flow with no hand-written field code. Alembic upgrades from the pilot schema with workflows intact. The interpreter executes a two-node graph on persisted Temporal.

## 4. Sprint 2 · Weeks 3–4 · Execution, editor, first external action

### Sima · Backend — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 2.1 | Run projection: step attempt and run event tables, status transitions | 12 |
| 2.2 | Version pinning at run acceptance | 12 |
| 2.3 | Connections and credentials: envelope encryption, resolve inside activity, permission recheck (AD-7) | 16 |
| 2.4 | Webhook gateway: test and live endpoints, signature on raw body, size limits, dedup by source key | 16 |
| 2.5 | Outbox and dispatcher with stable workflow ID | 16 |

### Tahir · Backend and AI — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 2.6 | Nodes: Manual, Set, IF, Wait, HTTP | 16 |
| 2.7 | Prompt to draft, constrained to the registry and validated before return | 16 |
| 2.8 | Assistant endpoint, streaming, clarification turns | 10 |
| 2.9 | HTTP connector hardening: pagination, response mapping, structured errors | 14 |
| 2.10 | Outbound egress proxy: block private, loopback and metadata destinations; recheck redirects | 16 |

### Tanvir · Frontend — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 2.11 | Node inspector with schema-driven forms | 18 |
| 2.12 | Mapping and expressions v1 with resolved-value preview | 16 |
| 2.13 | Validation surfacing at the affected node | 12 |
| 2.14 | Run console v1: list, filter, run detail | 16 |
| 2.15 | Assistant panel | 10 |

### Rahil Vahora · Project manager — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 2.16 | Sprint 1 acceptance, defect triage | 12 |
| 2.17 | Playwright journeys: publish, run, inspect both branches | 16 |
| 2.18 | Security review pass 1: secrets, log redaction | 14 |
| 2.19 | Load smoke setup with k6 | 10 |
| 2.20 | Staging cadence and release notes | 10 |
| 2.21 | Demo and regroom | 10 |

**Gate.** A live webhook produces a real HTTP call to an external endpoint, recorded with per-step inputs and outputs. An AI-generated draft referencing an unregistered node is refused.

## 5. Sprint 3 · Weeks 5–6 · Reliability gate and breadth

### Sima · Backend — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 3.1 | Schedules through Temporal Schedules: time zone, overlap policy | 10 |
| 3.2 | Failure policy: retry with backoff, error routes, cancellation, manual intervention | 14 |
| 3.3 | Plans, quotas, admission control, usage ledger | 16 |
| 3.4 | Simulation lab backend: fixtures, mocks, external writes stubbed | 16 |
| 3.5 | Reliability gate fixes | 16 |

### Tahir · Backend and AI — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 3.6 | OAuth connection flow: minimum scopes, state validation, serialized refresh | 14 |
| 3.7 | Connectors: SMTP, Google Sheets, Telegram | 18 |
| 3.8 | **OpenAPI importer** — read a specification, draft a request node, infer response schema | 18 |
| 3.9 | AI task node (classify, extract) with typed output validation | 12 |
| 3.10 | Connector test suite: expired tokens, pagination, duplicates, partial errors | 10 |

### Tanvir · Frontend — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 3.11 | Connections UI: create, test, status, dependent nodes, reconnect | 14 |
| 3.12 | Trigger configuration: manual, webhook, schedule | 14 |
| 3.13 | Live run status over WebSocket, reconnect from event sequence, cancel | 14 |
| 3.14 | Run detail and step inspection | 16 |
| 3.15 | Simulation lab UI with output comparison | 14 |

### Rahil Vahora · Project manager — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 3.16 | **Reliability acceptance suite**, automated | 18 |
| 3.17 | k6 load run, queue delay measurement | 10 |
| 3.18 | Tenant isolation tests under the restricted database role | 12 |
| 3.19 | Security review pass 2 | 12 |
| 3.20 | Beta onboarding material | 10 |
| 3.21 | Demo | 10 |

**Gate — Stage A exit, all three required.** Duplicate webhook with the dispatcher down produces one logical run. A worker killed between an accepted provider write and its recorded response produces no duplicate after recovery. A run in flight during a publish completes on its original version.

If this fails, Sprint 4 does not start. Extend and cut per Section 9.

## 6. Sprint 4 · Weeks 7–8 · Approvals, import, analytics, beta

### Sima · Backend — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 4.1 | Human tasks and approvals: durable signals bound to the exact arguments reviewed, expiry, one effective decision | 18 |
| 4.2 | Templates library: versioned packages, credential stripping, remap on import | 12 |
| 4.3 | Analytics aggregates: run volume, success rate, failure reasons | 12 |
| 4.4 | Backup and restore drill, retention jobs | 12 |
| 4.5 | Beta hardening and defect burn-down | 18 |

### Tahir · Backend and AI — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 4.6 | n8n importer mapping engine: translation table, direct-mapping ratio, unresolved report | 18 |
| 4.7 | Model budgets and cost reporting | 10 |
| 4.8 | Evaluation regression run and report | 10 |
| 4.9 | Knowledge retrieval v1 on pgvector: chunking, embeddings, permission-filtered retrieval | 18 |
| 4.10 | Low-confidence review path for AI outputs | 16 |

### Tanvir · Frontend — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 4.11 | Approvals inbox and decision detail | 14 |
| 4.12 | n8n import wizard with mapping report | 12 |
| 4.13 | Dashboard and analytics views | 14 |
| 4.14 | Templates UI | 10 |
| 4.15 | Polish: accessibility, empty and error states, reduced motion | 12 |
| 4.16 | Settings screens | 10 |

### Rahil Vahora · Project manager — 72 hours

| # | Task | Hours |
| --- | --- | --- |
| 4.17 | Full regression across four sprints, acceptance sign-off | 18 |
| 4.18 | Beta cutover: monitoring, alerting, on-call rota | 14 |
| 4.19 | Operator runbook and known limits | 12 |
| 4.20 | Incident path and support handling | 10 |
| 4.21 | Metrics baseline | 8 |
| 4.22 | Beta review and next-quarter backlog | 10 |

## 7. What the stretch plan buys over the baseline

| Added capability | Module |
| --- | --- |
| OpenAPI importer — connector breadth without hand-written nodes | M13 partial |
| OAuth plus four connectors instead of a spike | M04, M06 |
| Human tasks and approvals | M14 |
| Templates library | M07 |
| Analytics and reporting | M09 |
| Quotas, usage ledger, model budgets | M25 partial |
| Knowledge retrieval on pgvector | M10 partial |
| AI task nodes with typed validation | M03 |

Modules reached at the ceiling: **13 of 27** — M01 to M09, M12, M14, M24, plus parts of M13 and M25, and shared flows P-F01 to P-F05. That is R1 complete plus a meaningful slice of R2.

Still untouched: agents and digital employees, marketplace, embedded SDK, agency and white-label, browser and desktop automation, process mining, document intelligence, omnichannel, industry bundles, mobile, customer code execution, SSO and SCIM.

## 8. Probability, stated plainly

You asked for unrealistic, so here is what that means in numbers rather than tone:

| Outcome | Rough likelihood |
| --- | --- |
| Sprints 1–2 land in full | 55% |
| Sprint 3 reliability gate passes by end of week 6 | 40% |
| All four sprints land in full as written | 10–15% |
| Something demoable and genuinely durable by week 8 | 75% |

The last row is the one that matters. Even when this plan misses — and it will — it misses having built the spine correctly, which is the outcome the baseline plan also targets. That is why the stretch is worth attempting: the failure mode is "fewer features on a sound foundation," not "a broken foundation."

The 10–15% is not pessimism about the team. It is what an eight-week plan with zero slack and a single-threaded frontend is worth before any contact with reality.

## 9. Cut order when it slips

Decided now, in advance, so it is not argued about at week 5. Cut from the bottom.

1. 4.9 knowledge retrieval, 4.10 review path
2. 4.2 templates, 4.14 templates UI
3. 4.3 analytics, 4.13 dashboard
4. 3.8 OpenAPI importer
5. 4.1 and 4.11 approvals
6. 3.7 connectors beyond SMTP
7. 4.6 n8n importer, 4.12 import wizard

**Never cut:** 1.1, 1.3, 1.6, 1.7, 2.3, 2.4, 2.5, 3.16. Those are the spine and its proof. Everything else is negotiable; those are the product.

## 10. Burn conditions

Stop and replan if any of these occur, rather than absorbing them:

- Task 1.1 is not merged by day 7.
- Frontend is more than one sprint behind backend at any demo.
- The reliability gate fails twice.
- Contingency for any role is exhausted before the final day of a sprint.
- A Section 9 decision from the architecture document is still open on day 1.
