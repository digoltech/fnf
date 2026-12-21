# Six-phase backlog

Eight weeks, 40 days, six hours per person per day. Each role has 204 planned hours and 36 hours of contingency. Treat all items as estimates. The starter already covers portions of these tasks. Verify remaining work before opening issues.

## Phase 1 · Foundation & architecture

Days 1–5 · Critical · reserve 4 hours per person

Build a shared development environment and agree on the workflow format before the editor, execution engine and AI assistant start using it.

- [ ] **1.1 Architecture & requirements** (11 hours) Agree on the beta use case, system boundaries, acceptance criteria and accountable owners. Record assumptions and release risks.
- [ ] **1.2 Repository & environments** (13 hours) Set up GitHub branches, review rules, dependency locks and environment variables. Run FastAPI, Next.js, Redis and Temporal locally.
- [ ] **1.3 Database & migrations** (9 hours) Model users, workspaces, workflows, versions and nodes in PostgreSQL. Configure SQLAlchemy and an Alembic migration.
- [ ] **1.4 Authentication & sessions** (12 hours) Implement registration, login, logout and session checks using a managed identity service. Verify the provider’s password reset flow.
- [ ] **1.5 Organizations & workspaces** (9 hours) Create and select a workspace, edit the user profile and enforce basic owner and member roles at the API.
- [ ] **1.6 UI foundation & layout** (8 hours) Set up Next.js, TypeScript, Tailwind and shadcn/ui. Build shared components, navigation, sidebar, themes and responsive shells.
- [ ] **1.7 AI provider setup** (11 hours) Connect one available provider through LiteLLM. Configure a model, prompts, token logging and structured JSON output.
- [ ] **1.8 Workflow & node schemas** (17 hours) Define stable node IDs, directed edges, data ports, credential references and graph versions. Share sample payloads and validation errors.
- [ ] **1.9 AI examples & evaluation** (7 hours) Prepare valid and invalid workflow examples. Test prompts and save expected results as a small evaluation dataset.
- [ ] **1.10 Dashboard & API client** (7 hours) Create dashboard and settings screens. Wire Zustand, TanStack Query and API types. Add API documentation and consistent errors.

**Acceptance test**

A new user can register, sign in and create a workspace. A second account cannot access it. All four contributors can run the same sample workflow definition through schema validation.

**Handover**

Working app shell, initial database migration, API contract, provider test result, sample workflows and a reviewed engineering backlog.

## Phase 2 · Visual editor & execution engine

Days 6–13 · Critical · reserve 7 hours per person

Deliver one executable path from a saved React Flow diagram to a Python worker. Expand the node library only after this path passes a repeatable test.

- [ ] **2.1 React Flow canvas** (15 hours) Add drag-and-drop, connections, node selection, zoom, pan and minimap. Support duplicate and delete. Extend with undo, redo and sticky notes.
- [ ] **2.2 Node registry & SDK** (16 hours) Define a typed Python node contract, node versions, metadata and operation inputs. Expose supported nodes to the editor and AI.
- [ ] **2.3 Configuration inspector** (12 hours) Render configuration fields and credential selectors. Preview node inputs and outputs with validation feedback.
- [ ] **2.4 Workflow CRUD & releases** (13 hours) Create, name, save, edit, duplicate and delete drafts. Publish immutable versions. Import and export native workflow JSON.
- [ ] **2.5 Python interpreter & Temporal** (27 hours) Validate graph traversal, dispatch activities and save run state. Begin with manual, sequential execution. Trial independent parallel branches.
- [ ] **2.6 Logic & control nodes** (16 hours) Prioritize IF, Filter, Edit Fields and Stop and Error. Extend to Switch, Merge, Split, bounded Loop, Wait and Set Variable.
- [ ] **2.7 Mapping & expressions** (17 hours) Map prior outputs into inputs, apply simple transformations and preview values. Add expression suggestions for supported fields.
- [ ] **2.8 Workflow validation** (16 hours) Block invalid ports, missing required values and unsupported cycles. Report issues at the affected node before running.
- [ ] **2.9 Smart node suggestions** (11 hours) Prototype. Rank compatible next steps from the registry. Test choices against recorded examples and reject unsupported node types.
- [ ] **2.10 Automatic field mapping** (10 hours) Prototype. Suggest source and destination pairs from field names and types. Flag uncertain matches for confirmation.
- [ ] **2.11 Canvas aids & Business Mode** (7 hours) Prototype. Show plain-language step labels, health indicators, connection previews and a basic automatic layout for sample graphs.
- [ ] **2.12 Integration smoke tests** (4 hours) Run Manual Trigger, fixture HTTP Request, Filter and IF. Transform matching items and return a controlled error for invalid data.

**Acceptance test**

Publish a draft, run the sample graph and inspect both branches. Save a later draft and verify the earlier run retains its original version. Reject a broken connection before execution.

**Handover**

Working canvas, versioned workflow APIs, initial node catalog, Python execution worker and recorded sample run. The complete 12-node target appears on page 19.

## Phase 3 · Integrations, triggers & monitoring

Days 14–20 · Critical · reserve 6 hours per person

Connect a real inbound event to a controlled outbound action, record the run and support safe recovery. Start with accounts already available for testing.

- [ ] **3.1 Credentials & connections** (15 hours) Create, edit, encrypt and test API key, bearer and basic credentials. Prototype one OAuth flow. Show connection status and dependent nodes.
- [ ] **3.2 Webhook gateway** (12 hours) Separate test and production URLs. Authenticate requests, deduplicate deliveries, set response behavior and persist accepted events.
- [ ] **3.3 Schedules & time zones** (8 hours) Support recurring schedules, cron input, time zones and activation controls. Verify each scheduled occurrence starts one run.
- [ ] **3.4 Connector SDK & catalog** (15 hours) Standardize configuration, provider errors, authentication, input validation and action discovery. Provide a test playground.
- [ ] **3.5 Initial provider actions** (20 hours) Connect HTTP, SMTP and Telegram first. Add Sheets or another approved service if credentials are available. See page 19 for the target catalog.
- [ ] **3.6 OpenAPI importer** (15 hours) Prototype. Read one OpenAPI specification, draft a request node and infer a response schema from a sample. Require approval before use.
- [ ] **3.7 Execution records & logs** (10 hours) List running, waiting, successful and failed runs. Show duration, redacted logs, node inputs and outputs and basic error notifications.
- [ ] **3.8 Live run status** (8 hours) Publish node state changes over WebSockets. Refresh stored history after a lost connection. Allow an operator to cancel an active run.
- [ ] **3.9 Retry & error policy** (12 hours) Classify temporary failures, limit retries and support operator retry. Check uncertain external writes before repeating them.
- [ ] **3.10 AI error explanation** (9 hours) Prototype. Convert a sanitized failure trace into a likely cause and a suggested next check. Keep the original error accessible.
- [ ] **3.11 n8n JSON migration** (12 hours) Prototype. Map a small set of source nodes to local definitions. Report unsupported operations and require credentials to be connected again.
- [ ] **3.12 Provider test suite** (8 hours) Exercise a lead webhook, validation, row storage and notification. Repeat a delivery and confirm duplicate suppression.

**Acceptance test**

An authenticated lead event creates a single run, stores a validated record and sends a test notification. Replay the event, simulate a temporary provider failure and inspect recovery in the run console.

**Handover**

Working webhook and schedule paths, connector contract, credential controls, execution history and one end-to-end integration demonstration. Label provider mocks explicitly.

## Phase 4 · AI automation & intelligent workflows

Days 21–27 · Very high · reserve 6 hours per person

Use the approved node catalog to turn a prompt into an editable draft. Keep user review between every generated draft and live execution.

- [ ] **4.1 Prompt-to-workflow generation** (24 hours) Generate graph JSON, choose supported nodes, connect ports and suggest configuration. Detect missing credentials and validate before preview.
- [ ] **4.2 Conversational editing** (12 hours) Clarify requirements, modify an existing draft and regenerate a selected section. Show changes and preserve the user’s previous version.
- [ ] **4.3 Assistant & chat interface** (14 hours) Build prompt history, workflow explanations, descriptions and expression suggestions. Trial English, Hindi and Gujarati prompts.
- [ ] **4.4 Model management** (11 hours) Select an approved model, connect an account and handle model errors. Start with one provider and mock fallback behavior.
- [ ] **4.5 Basic AI agent** (17 hours) Prototype. Configure instructions, role, personality, model, tool access and short conversation memory. Log one approved workflow tool call.
- [ ] **4.6 Knowledge base & retrieval** (14 hours) Prototype. Upload a PDF, extract text, split into chunks, generate embeddings, store in pgvector and answer a question with a source reference.
- [ ] **4.7 Document-to-workflow** (9 hours) Prototype. Read a short procedure, identify missing details and propose a workflow draft using existing approved operations.
- [ ] **4.8 Workflow optimization** (8 hours) Prototype. Review a draft for repeated calls, unnecessary steps and likely cost reductions. Display suggestions without changing the active graph.
- [ ] **4.9 AI repair suggestions** (8 hours) Prototype. Use redacted traces to suggest a corrected field or configuration. Require a successful test and explicit acceptance.
- [ ] **4.10 AI costs & usage** (10 hours) Record model, token counts and estimated charge per request. Show workflow totals and indicate when pricing is unavailable.
- [ ] **4.11 Simulation foundation** (11 hours) Generate mock inputs, intercept external writes and preview results. Mark unsupported operations and block access to live services during a test.
- [ ] **4.12 AI validation & evaluation** (6 hours) Score examples for valid JSON, allowed nodes, correct field mapping and safe tool use. Record limitations and failed examples.

**Acceptance test**

Generate a lead workflow from natural language. Correct the draft, run it using mock data and confirm no external message was sent. Invalid model output must never become a published workflow.

**Handover**

Reviewed workflow generator, assistant interface, usage report and simulation demonstration. Agent, document retrieval and repair examples remain limited prototypes.

## Phase 5 · Business workflows & SaaS features

Days 28–34 · High · reserve 7 hours per person

Reuse the existing runtime to pilot approvals and customer-facing management screens. Keep payment, agency and document features in test environments.

- [ ] **5.1 Template library** (10 hours) List and preview templates by category. Duplicate a private template, guide credential setup and trial AI customization.
- [ ] **5.2 Human approvals** (13 hours) Create a personal task inbox. Assign a pending task, collect comments, approve or reject it, resume a waiting run and record history. Trial email alerts.
- [ ] **5.3 Document intelligence** (13 hours) Prototype. Extract PDF text, summarize it and parse sample invoice fields. Demonstrate template-based generation using a small approved dataset.
- [ ] **5.4 Data tables & CSV** (10 hours) Prototype. Preview a small CSV or Excel sheet, validate fields and import rows into a project table. Report rejected records separately.
- [ ] **5.5 Analytics & ROI** (12 hours) Display workflow counts, active runs, success, failure, duration, tokens and estimated cost. Trial daily and monthly charts, hours saved and ROI.
- [ ] **5.6 Subscription foundation** (13 hours) Prototype. Model free and paid plans, execution limits, AI and workspace quotas, usage history and subscription status. Test a sandbox payment only.
- [ ] **5.7 Super-admin views** (9 hours) Prototype. Show users, workspaces, workflows, subscriptions, usage and integrations. Limit activation and suspension controls to authorized admins.
- [ ] **5.8 Automation discovery** (10 hours) Prototype. Collect a short business questionnaire, recommend automations and let the user open a suggested draft. Process mining comes later.
- [ ] **5.9 Industry examples** (8 hours) Prototype. Prepare a lead-routing example and a document or HR example. Include setup notes, sample inputs and expected outputs.
- [ ] **5.10 AI digital employee** (12 hours) Prototype. Reuse the agent foundation for one role, with permitted tools, a named manager and an escalation rule. Use simulated actions.
- [ ] **5.11 Agency foundation** (8 hours) Prototype. Show client workspaces in a portfolio view. Verify tenant separation. Branding, resale billing and custom domains remain future work.
- [ ] **5.12 Testing & migration iteration** (22 hours) Retest import mappings, simulate invalid inputs and collect a compatibility report. Prioritize fixes to shared execution paths over extra prototypes.

**Acceptance test**

A manager approves or rejects a pending request. Exactly one decision is recorded, the correct path resumes and the dashboard reflects the outcome. Show available prototypes separately.

**Handover**

Template setup, task inbox, approval history and basic analytics. Review any completed admin, agency, document, billing and AI demos against their limited scope.

## Phase 6 · Testing, hardening & private beta

Days 35–40 · Critical · reserve 6 hours per person

Stabilize the workflows selected for the pilot, collect test evidence and deploy only if the security and recovery checks pass.

- [ ] **6.1 Functional testing** (13 hours) Exercise sign-in, project roles, editing, publish controls, templates, settings, connection changes and validation feedback.
- [ ] **6.2 End-to-end workflows** (16 hours) Test manual, conditional, parallel, loop, scheduled, webhook, cancellation and approval paths where supported. Verify duplicate handling and restarts.
- [ ] **6.3 AI quality evaluation** (12 hours) Test unsupported nodes, bad mappings, malformed output, model failures, unauthorized tools, prompt injection, retrieval and spending controls.
- [ ] **6.4 Security & permissions** (11 hours) Check tenant isolation, revoked access, credential protection, masked logs, request limits, upload handling, outbound restrictions and webhook signatures.
- [ ] **6.5 Load & performance** (7 hours) Run a controlled concurrency test. Measure queue delay, API response time, step duration and failure rate. Record the tested workload.
- [ ] **6.6 Stabilization** (19 hours) Fix data loss, isolation, duplicate-action and execution blockers first. Rerun the affected scenarios and record remaining defects.
- [ ] **6.7 UI & accessibility** (7 hours) Review responsive layouts, keyboard use, empty states, progress indicators, readable errors and recovery instructions.
- [ ] **6.8 Deployment & CI/CD** (11 hours) Set up VPS, Docker Compose, Nginx, TLS, DNS, PostgreSQL, Redis, Temporal, workers, Next.js, automated releases and database backup.
- [ ] **6.9 Monitoring & logs** (6 hours) Connect Sentry and structured logs. Add health checks, worker alerts and run IDs for support investigations.
- [ ] **6.10 Guides & handover** (9 hours) Write onboarding, workflow creation, API, integration, AI, administration and deployment guides with troubleshooting and known limitations.
- [ ] **6.11 UAT & release decision** (9 hours) Run user acceptance testing with a controlled pilot account. Review test evidence, open defects, rollback steps and access approvals.

**Acceptance test**

Demonstrate a workflow from trigger to action, recover from an interrupted worker and restore a backup in a test environment. Block release if critical defects remain or tenant isolation fails.

**Handover**

Hosted private beta if approved, tested frontend and APIs, worker infrastructure, connector inventory, AI evaluation, admin access, test report, operating guide and known limitations.

