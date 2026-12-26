# fnF architecture decisions and build roadmap

This document answers three questions that the existing documentation leaves open: what is actually built today, what infrastructure the product requires beyond a web application and an API, and in what order the system should be constructed.

It complements rather than replaces the other planning documents. [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) sequences delivery by module and acceptance scenario. [SPRINTS.md](./SPRINTS.md) is an eight-week private-beta backlog with hour estimates. [02.fnF_Technology_Stack_and_Architecture.pdf](./02.fnF_Technology_Stack_and_Architecture.pdf) states the target technology per subsystem. This document records the decisions that bind those together, the defects in the current pilot that must be corrected before expansion, and a realistic effort baseline.

Assessment date: 25 December 2026, against commit `7b7e135`.

## 1. Measured current state

The documentation set is substantially ahead of the implementation. This is not a criticism of either, but every schedule must be built against the lower number.

| Area | Documented target | Implemented today |
| --- | --- | --- |
| API surface | 329 paths in the draft OpenAPI | 30 routes across `main.py` and `workspaces.py` |
| Backend code | Eleven subsystem groups | 1,207 lines of Python |
| Web application | Twelve navigation areas, roughly eighty screens | One page, 1,623 lines including the generated client |
| Node catalog | Connector SDK, OAuth, HTTP, provider actions | Seven pure offline node kinds, no external I/O |
| Execution | Temporal orchestration, activity pools, durable waits, reconciliation | One `simulate_graph` activity invoked by one workflow |
| Data model | Roughly thirty entities | Ten tables, none for events, attempts, outbox or connections |
| Feature flows | 284 across 27 modules | The lead-triage pilot journey |

Approximately three percent of the specified product exists. What exists is clean and correctly scoped as a pilot: tenancy, membership, invitations, draft and published version separation, graph validation, and a Temporal path that is wired but carries no real work.

Two artefacts are misleading and should be relabelled or regenerated:

- `project-documentation/fnF_OpenAPI.json` declares 329 paths but only 9 component schemas. It is a path inventory, not a contract. No client should be generated from it.
- `contracts/openapi.json` contains 11 paths and predates the workspace router. It is stale.

## 2. Blocking defects in the pilot data model

These are not gaps to fill later. Each one is load-bearing, and the cost of changing it rises with every node, screen and migration added on top. All five should be corrected before Stage A2 completes.

**D1 — The value type is scalar.** `engine/schema.py` defines `Value = str | int | float | bool | None`. Real automation carries lists of records. Every mapping expression, every connector response, every batch operation and every loop depends on an item-collection model. This single decision propagates into the expression language, the inspector UI, the node contract and the run viewer.

**D2 — Node configuration is hardcoded.** `Node` carries `field` and `value` columns shared by all seven kinds. Node configuration must be an opaque JSONB document validated against the schema that the node itself declares. The present design cannot express an HTTP node, let alone a connector catalog.

**D3 — Output ports accept one connection.** The validator rejects a second edge from the same port. Fan-out to parallel branches is ordinary in this product category.

**D4 — All cycles are rejected.** Correct for the pilot. The target requires bounded loop nodes with an explicit iteration cap, which is a different construct from an arbitrary cycle and must be modelled deliberately.

**D5 — Synchronous database access.** `db.py` uses `create_engine` and the route handlers are synchronous, while the architecture document specifies asynchronous handlers for network-bound work. Converting later means touching every handler and every test.

Two further items are lower severity but should be settled early: the `runs` table stores a whole result blob with no step attempts or run events, and authentication is local password sessions while the architecture document delegates sign-in to an OIDC provider.

## 3. Architecture decisions

### AD-1 — Modular monolith with worker pools, not microservices

**Decision.** One FastAPI application owns all business logic, organised into Python packages with enforced boundaries. Execution runs in separate worker processes. No domain is given its own service or its own database.

**Rationale.** Correctness in this product rests on committing the accepted event, the run record and the dispatch outbox row in a single database transaction. Splitting those writers across services converts a local transaction into a distributed one and forfeits the exactly-once guarantee, which is the central promise of the platform. The technology architecture document reaches the same conclusion: one Python backend for business logic, independently deployable workers for execution.

**Rejected alternative.** Service-per-module. It multiplies deployment, tracing and schema-coordination cost before there is any load to justify it, and it attacks the one property hardest to recover.

**Boundaries inside the application.** `identity`, `tenancy`, `workflow`, `publishing`, `triggers`, `runs`, `connections`, `catalog`, `ai`, `billing`, `analytics`, `admin`. Cross-package access goes through each package's public interface. A package that later needs independent scale lifts out cleanly; most never will.

### AD-2 — Infrastructure is required, and a web application with an API is not sufficient

**Decision.** The minimum viable production footprint is PostgreSQL, Redis, object storage, a Temporal service, an API process, and at least one worker process, with an isolated runner host added before any customer code executes.

**Rationale.** The defining product promise is that a published workflow continues running when the browser closes, survives a process restart during an external write, waits days for a human decision, and never repeats a logical effect. None of that is achievable inside a request/response pair.

| Component | Responsibility | Why it cannot be deferred |
| --- | --- | --- |
| PostgreSQL | State of record: definitions, access, events, runs, attempts, outbox, usage | The transaction boundary that AD-1 depends on |
| Worker processes | Execution, separated from the API | A run outlives the request that started it |
| Temporal | Durable timers, signals, retries, replay, worker versioning | Waits and approvals must survive restarts |
| Redis | Rate limits, run-status fan-out, locks | WebSocket delivery and provider throttling |
| Object storage (R2 or S3) | Large inputs, outputs and files | Large payloads do not belong in table rows or workflow history |
| Isolated runner host | Customer code execution | A subprocess is not an isolation boundary |
| Outbound proxy | Egress control | Users control the URLs the platform calls; SSRF is in scope by design |

This is six to eight processes, which Docker Compose on a single VPS already runs; `compose.yaml` covers most of it. Container orchestration is not required until measured worker count and availability targets justify it, as the architecture document states.

### AD-3 — Temporal in preference to a job queue

**Decision.** Keep Temporal. Run it with real persistence; `temporal server start-dev` in `compose.yaml` is ephemeral and cannot be used to verify recovery.

**Rationale.** A Redis or PostgreSQL job queue is simpler and cheaper, and is what the closest comparable product uses. Temporal supplies durable timers, signals, deterministic replay and worker versioning without bespoke code, and those capabilities are precisely the ones Section 5 identifies as the competitive position. Building them by hand on a queue is a multi-quarter effort with a worse failure surface.

**Consequence.** Workflow code must stay deterministic and free of I/O. All network and database access belongs in activities. Replay tests against recorded histories gate every interpreter change.

### AD-4 — Item-collection data model

**Decision.** A node receives and returns a list of items, each item a JSON object with an optional binary reference. Replaces D1.

**Consequence.** The expression language, the mapping UI, batching, loop semantics and the run viewer are all specified against this model, not retrofitted to it.

### AD-5 — One node contract, three consumers

**Decision.** A node is declared once in typed Python. That declaration produces the JSON Schema the editor renders as a form, the rules the validator enforces at save and publish time, and the typed interface the activity worker executes.

**Rationale.** Divergence between the editor's idea of a node and the worker's idea of a node is the most common structural failure in this product category. A single declaration makes divergence impossible rather than merely discouraged.

**Consequence.** Implementation code and secrets never reach the browser. The AI assistant drafts only from the registry, so a generated draft cannot reference a node or operation that does not exist.

### AD-6 — Contracts flow from Python to TypeScript, enforced in CI

**Decision.** Pydantic models are the source. The OpenAPI document is generated from the running application; the TypeScript client is generated from that document; CI fails on an incompatible contract change. The draft OpenAPI file in this directory is reference material for planning and is never a generation input.

### AD-7 — Credentials resolve inside the activity

**Decision.** Connection secrets are encrypted with a per-connection data key under a managed key. They are resolved at the moment of use inside an activity, never returned to the API response and never to the browser. Permission is checked when the workflow binds the connection and checked again when the activity resolves it.

**Consequence.** An editor may use a shared connection without being able to read its token, which is the boundary the architecture document names.

### AD-8 — The runner is a trust boundary, not a scaling unit

**Decision.** Customer code executes on separate hosts, in a fresh sandbox per job, on a read-only base image with a temporary writable directory, with outbound network denied by default. It ships disabled until isolation, network restriction, resource limits and cleanup each pass independent tests.

**Rationale.** This is the only component whose separation is justified by security rather than load, so it is the only one separated from day one regardless of scale.

### AD-9 — Identity delegated, sessions owned

**Decision.** Sign-in, multi-factor and password recovery go to an OIDC provider. The application validates tokens and issues its own revocable cookie sessions with CSRF protection. The pilot's local password store remains for local development only and is removed before any real account exists.

## 4. Deployable units

| Unit | Contents | Split from the start? |
| --- | --- | --- |
| `web` | Next.js application | Yes |
| `api` | FastAPI, all domain packages | Yes |
| `dispatcher` | Outbox poller that starts Temporal workflows | No — runs inside `api` until outage behaviour demands otherwise |
| `orchestrator-worker` | Temporal workflow worker, the graph interpreter, deterministic | Yes |
| `activity-workers` | Queues for connectors, AI and file processing, with independent concurrency caps | Yes, as one pool; split per queue when one starves another |
| `webhook-gateway` | Public ingress, signature verification, deduplication | No — routes within `api` until abuse or scale requires isolation |
| `runner` | Sandboxed code execution | Yes, per AD-8 |

## 5. Competitive position

Catalog breadth is not a winnable fight. The incumbent has several hundred community-maintained nodes and years of contribution. Matching that by hand is how a small team exhausts itself without differentiating.

Breadth should be produced generatively instead: a first-class HTTP node, OAuth connection handling, and an OpenAPI importer together mean any provider with a published specification becomes a usable connector without bespoke work. Hand-written connectors are reserved for the few providers whose authentication or pagination defeats the generic path.

The defensible positions are reliability and verifiability, which map onto modules already specified:

| Weakness in the incumbent category | fnF answer | Module |
| --- | --- | --- |
| Fragile long waits and retries | Durable execution; reconcile a remote result before retrying a write | M02 |
| No real test story | Simulation lab with fixtures, mocks, pinned versions and output comparison | M12 |
| Weak version isolation | A run completes on the version pinned at acceptance, regardless of later publishes | M01, P-F04 |
| Human approval bolted on | Approvals as durable signals bound to the exact arguments reviewed | M14 |
| AI features generating invalid graphs | Drafts constrained to the node registry and validated before they can be published | M03 |
| Debugging requires a full re-run | Replay from a step using recorded inputs | M05 |
| Switching cost | n8n import as an acquisition path | M24 |

## 6. Roadmap

Stage A is the system. Stages B through F are breadth laid on it. Resist building screens before Stage A's exit gate passes, because every screen built on the pilot data model will be rebuilt.

### Stage A — Execution spine

| Step | Work |
| --- | --- |
| A1 | Data model and migrations: tenancy, workflow, draft revision, published version, deployment, trigger, accepted event, run, step attempt, run event, outbox, connection. Row-level security with a restricted application role. Tenant-scoped unique constraints. |
| A2 | Node contract v1 per AD-5, on the item-collection model per AD-4. Corrects D1 through D4. |
| A3 | Interpreter in Temporal: deterministic traversal in workflow code, all I/O in activities. Nodes: Manual, HTTP, Set, IF, Wait. |
| A4 | Reliable dispatch: event deduplication by stable source key, outbox commit, dispatcher retry with a stable workflow ID. |
| A5 | Connections and credentials per AD-7. |

**Exit gate.** The intake-to-follow-up trace on page 15 of the technology architecture document passes, including every exception branch. Specifically: the same webhook delivered twice while the dispatcher is down produces one logical run; a worker killed between an accepted provider write and its recorded response produces no duplicate record after recovery; a run in flight when a new version is published completes on its original version.

If that gate does not pass, nothing built after it is trustworthy.

### Stage B — Product surface

Editor canvas, node inspector, expressions and field mapping, run console with live status and step inspection, workflow library, version history, simulation lab (M12), n8n importer (M24). This is where the system begins to read as a product.

### Stage C — Breadth

OAuth connection flows, OpenAPI importer, the first eight connectors, webhook gateway hardening, schedules with time zones and overlap policy, forms.

### Stage D — Commercial

Plans, quotas and admission control, the usage ledger, subscriptions and reconciliation, customer analytics, templates.

### Stage E — Differentiators

AI workflow builder, model gateway and budgets, agents with bounded tool loops, human tasks and approvals, document intelligence, industry bundles.

### Stage F — Later releases

Agency and white-label, marketplace, embedded SDK, browser and desktop automation, process mining.

Stages A through D correspond approximately to release R1 plus the commercial foundation; E to R2; F to R3 and R4.

## 7. Effort baseline

`SPRINTS.md` budgets roughly 816 person-hours across eight weeks for six phases. That budget produces a credible demonstration. It does not produce Stage A.

A defensible baseline, for a team of four to six engineers with relevant experience:

| Stage | Calendar estimate |
| --- | --- |
| A — Execution spine | 3 to 4 months |
| B — Product surface | 3 months |
| C — Breadth | 2 months |
| D — Commercial | 2 months |
| R1 total | 9 to 15 months |

The range is wide because it depends on how much connector work is generated rather than written, and on whether identity, object storage and Temporal are managed services or self-operated. Treat these as planning figures to be replaced by measured velocity after Stage A1.

The distinction between a demonstration and a product should be explicit in every schedule, because downstream decisions on hiring, hosting and commitments all follow from it.

## 8. Immediate work

In priority order, before any further feature work:

1. Fix D1 and D2 — the item-collection model and schema-driven node configuration. Everything else is built on these.
2. Replace development-mode Temporal with a persisted deployment, otherwise recovery behaviour cannot be observed.
3. Write the duplicate-webhook test and the killed-worker reconciliation test before the code they exercise. These two tests define the product.
4. Regenerate `contracts/openapi.json` and mark `fnF_OpenAPI.json` as planning reference, not a generation input.
5. Decide on asynchronous handlers (D5) and record the decision; the cost only grows.

## 9. Decisions requiring an owner

These cannot be settled from the documentation and block specific stages.

| Decision | Blocks | Notes |
| --- | --- | --- |
| Hosting region and data residency | Stage A1 | Determines managed versus self-hosted Temporal and object storage |
| Identity provider selection | Stage A1 | AD-9; affects the membership model |
| Managed or self-hosted Temporal | Stage A3 | Cost against operational burden |
| Retention policy for payloads and run history | Stage A1 | Drives storage sizing and the object lifecycle |
| Target concurrency and recovery objectives | Stage D | Required before paid launch |
| Team size and composition | All | Section 7 assumes four to six engineers |
