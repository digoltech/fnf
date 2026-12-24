# Master application flow

fnF gives teams one workspace to design, connect, simulate, publish and operate business automations. Editors and business users share a versioned workflow. Background workers execute approved releases and expose durable results for people to monitor, recover and audit.

![Master application journey and workspace home wireframe](./assets/app-overview.png)

```mermaid
flowchart TD
    A["Visit fnF and choose registration or sign-in"] --> B["Verify identity and resolve workspace membership"]
    B --> C{"Existing eligible workspace?"}
    C -->|No| D["Create organization, workspace and initial project"]
    C -->|Yes| E["Open authorized workspace and project"]
    D --> E
    E --> F["Create draft from canvas, AI, template or import"]
    F --> G["Configure nodes and local connections"]
```

```mermaid
flowchart TD
    A["Configured draft and local connections"] --> B["Validate, simulate and review revision"]
    B --> C{"Required setup, tests and approvals pass?"}
    C -->|No| D["Correct draft, connection, test or review issue"]
    D --> B
    C -->|Yes| E["Publish immutable version and activate permitted trigger"]
    E --> F["Inspect run, tasks and results"]
    F --> G{"Failure or approval needed?"}
    G -->|Yes| H["Open recovery or human task and resolve"]
    H --> F
    G -->|No| I["Review usage and improvement options"]
```

## Architecture of the application experience

The user journey is organized around the active organization, workspace, project and environment. Every module links back to one of these contexts, with platform administrators using separately authorized service operations.

### Proposed navigation

The main sidebar groups related modules by activity. Global controls include the workspace/project switcher, search, notifications, help, account and contextual action menus. A project screen always shows the relevant version and environment where needed.

| Navigation area | Screen families | Module designs |
| --- | --- | --- |
| Home | Overview, onboarding checklist, active runs, pending tasks, recent work | Shared P-F02, P-F03; M08, M09 |
| Workflows | Library, canvas, inspector, validation, versions, templates, test lab, imports | M01, M07, M12, M24 |
| Runs | Active, waiting, failed, history, run detail, incidents and recovery | M02, M05 |
| Tasks | My inbox, approvals, manager queue and decision history | M14, M26 |
| Integrations | Catalog, connector detail, credentials, import wizard, Integration Studio | M04, M06, M13 |
| AI | Assistant, model selection, agents, knowledge and digital employees | M03, M10, M17, M25 |
| Data | Files, tables, documents, sync jobs, browser recipes, enrolled devices | Shared P-F06; M15, M16, M20, M21 |
| Business | Solutions, discovery, reports, communication inbox and campaigns | M09, M11, M22, M27 |
| Developer / Marketplace | Marketplace, seller portal, embedded applications and connector distribution | M13, M19, M23 |
| Agency | Client portfolio, branding, onboarding, billing and reporting | M18 |
| Settings | Organization, members, roles, project environments, billing, keys, security, device settings | Shared P-F03, P-F07, P-F08; M06, M08, M25, M26 |
| Platform admin | Authorized service health, tenant controls and release evidence | Shared P-F09 |

### Proposed screen routes and deep links

These browser route patterns are application navigation proposals. They are distinct from the backend OpenAPI paths. Every deep link must restore the authorized context, or show access/expired-resource state.

| Screen | Route pattern |
| --- | --- |
| Workspace home | /w/:workspaceId/home |
| Project workflow library | /w/:workspaceId/p/:projectId/workflows |
| Workflow editor and version | /w/:workspaceId/p/:projectId/workflows/:workflowId?revision=:revision |
| Run inspector | /w/:workspaceId/p/:projectId/runs/:runId |
| Review detail | /w/:workspaceId/p/:projectId/reviews/:reviewId |
| Task inbox / detail | /w/:workspaceId/tasks/:taskId |
| Integrations / connections | /w/:workspaceId/integrations/:connectorId and /connections/:connectionId within workspace |
| Module project resource | /w/:workspaceId/p/:projectId/:module/:resourceId |
| Workspace settings | /w/:workspaceId/settings/:section |
| Shared user settings | /account/:section |
| Agency client | /agency/:agencyId/clients/:clientId |
| Embedded editor | /embed/:appId/workflows/:workflowId (scoped session) |
| Platform admin | /admin/:section (explicit admin authorization) |

## End-to-end journeys

Each journey links screens from multiple modules. Start with the owner and desired outcome, then use the module design for precise interaction, rules and acceptance criteria.

| Journey | Screen sequence and system handoff | Verification |
| --- | --- | --- |
| Create first lead automation | P-F01 sign-up → P-F02 project → M04/M06 connect CRM → M01 draft → M12 simulate → P-F04 publish → P-F05 activate webhook → M02 run → M05 inspect and M09 report | Replay delivery; one accepted run, one CRM write, one notification, and visible branch result. |
| AI workflow from SOP | M16 upload/read authorized procedure → M03 prompt/clarifications → M01 edit → M06 connect → M12 test → P-F04 review → M02 run | User sees assumptions and source context; invalid graph cannot publish. |
| Migrate n8n | M24 upload → inspect/mapped → reconnect M06 → M01 fix → M12 compare outputs → P-F04 publish | Direct mapping ratio, unresolved nodes and test pass rate remain independent and visible. |
| Build connector | M13 import OpenAPI → author node form → M06 test credential → certify privately → M04 install → M01 bind and M12 test | Verified private version and operation schema; no secret in package. |
| Recover interrupted provider write | M02 accept/event → activity uncertain → M05 incident → inspect receipt → eligible retry/resume or M14 human review → M09 reconcile | Only reconcile-confirmed effect or safe retry proceeds. |
| Review agent action | M10 configure permitted agent → M12 evaluation → M14 approval node/tool decision → M02 resume → M05 action history → M25 cost | One authorized decision; no unapproved tool execution; evidence and actual spend visible. |
| Install sector solution | M27 select industry → M07 install bundle → M06 connect → M16/M21 configure files/data → M12 test → P-F04 publish → M09 measure | Two customer installs get distinct scoped IDs; eligible data and reports reconcile. |
| Agency client and embedding | M18 client invitation → P-F03 permission → branded setup/plan → M23 embedded session → M01 embedded editor and M05 history | Two client sessions cannot share records, credentials or usage. |
| Marketplace buyer | M19 browse/license → M07/M04 install → local credentials → M12 test → P-F04 deploy | License and payment are confirmed; private seller data and credentials absent from install. |
| Browser/device automation | M20 enroll device → M15 record recipe → M12 isolated test → M02 dispatch → device claims/finishes → M05 evidence | Revoked device blocked, uncertain job effect reviewed before retry. |
| Process discovery and ROI | M11 intake/evidence/map → score/value → M03 draft → M01 build → M12 test → M02 deploy → M09 actual baseline comparison | Owner traces recommendation evidence and actual savings metric. |

## System interaction and durable state

~~~text
  User or approved external event
            |
  Next.js app / trigger gateway / scoped embedded SDK
            | validate identity, workspace, schema, version
            v
  FastAPI — transaction: event + run + dispatch outbox
            | durable start by logical run ID
            v
  Temporal orchestration — state, timers, waits and signals
            | versioned node activities
            v
  Python workers -- connector / AI / file / runner adapters
            | attempts, checkpoint, receipt, usage, event
            v
  PostgreSQL history and projections  --> Next.js run UI
  Object store for payloads/files; Redis for transient views
~~~

```mermaid
flowchart TD
    A["User action or authenticated trigger"] --> B["FastAPI verifies workspace, event, version and limits"]
    B --> C{"Request authorized and unique?"}
    C -->|No| D["Reject invalid request or return existing receipt"]
    C -->|Yes| E["Commit event, run and dispatch outbox"]
    E --> F["Temporal starts workflow by stable run ID"]
```

```mermaid
flowchart TD
    A["Worker resolves pinned node and records attempt"] --> B{"Step completed or requires wait/recovery?"}
    B -->|No| C["Durable wait, retry policy or human approval"]
    C --> A
    B -->|Yes| D["Checkpoint output and store run event"]
    D --> E{"Next eligible step?"}
    E -->|Yes| A
    E -->|No| F["Persist terminal run state and usage"]
    F --> G["Browser reloads authorized run projection"]
```

### Workflow entry and state transitions

| State object | Allowed progression and recovery |
| --- | --- |
| Draft revision | New → saved/dirty → validated or invalid → test passed/failed → review pending/approved. Editing invalidates prior evidence. |
| Published version | Created from approved revision and immutable. Can be restored into a new draft or selected for environment deployment. |
| Deployment / trigger | Configured → test verified → active/inactive. A live run pins version at acceptance; later deployment change affects only new starts. |
| Accepted event / run | Verified event → accepted/deduplicated → queued/running → waiting/retrying → success/failed/stopped/canceled. Persist acceptance before external dispatch. |
| Step attempt | Ready → executing → recorded output or classified failure → eligible retry/reconciled/compensated. Completed logical effects are not repeated. |
| Human task | Assigned/pending → approved/rejected/expired/escalated → durable run signal; one effective decision per stage. |
| Billing and usage | Measured event → immutable ledger → aggregate/reconciled statement. Payment checkout pending precedes verified provider receipt/entitlement. |

### Example runtime event envelope

~~~json
{
  "workspace_id": "<verified workspace>",
  "trigger_id": "<active trigger>",
  "event_id": "<provider or schedule occurrence key>",
  "occurred_at": "<UTC timestamp>",
  "payload_ref": "<scoped payload or fixture reference>"
}
~~~

The proposed envelope is normalized from manual, webhook, schedule, form and provider inputs. The server resolves the published version and environment instead of trusting external object identifiers. Deduplication uses a stable source key. The event and run/outbox record become durable before worker start.

## Release path

| Release | First useful product slice | Key verification |
| --- | --- | --- |
| R1 Core automation | Workspaces, editor, basic runtime, triggers, secure connections, initial connectors, logs, usage controls, prompt-to-draft, simulation, Business Mode, OpenAPI import and limited n8n migration. | Authenticated event → real test action → durable recovery; supported import compares sample outputs. |
| R2 Business operations | Templates, data sync, knowledge and agents, approvals, industry bundles, document automation, communications, ROI, model budgets and mobile approvals. | Customer installs a sector bundle, approves a task, and reconciles reports. |
| R3 Agencies and developers | Client agency portfolio, branding, billing, embedded SDK, full Integration Studio and reviewed marketplace. | Two client tenants and one host integration operate in isolation; private package release and installation verified. |
| R4 Enterprise automation | Process mining, desktop agent, browser RPA, advanced governance, supervised agent teams and private deployment. | Measured process baseline plus approved rollout proves improvement without unsafe automation. |

The sprint backlog is an eight-week private-beta plan, while R1–R4 describe the longer-term product scope. A phase or release label indicates a starting slice, not completion of all listed feature groups.

## Module directory

| Module | Feature groups | First scope | Specification |
| --- | --- | --- | --- |
| 01. Visual workflow builder | 18 | R1 | [Flow design](./modules/01-visual-workflow-builder.md) / [PDF](./modules/01-visual-workflow-builder.pdf) |
| 02. Workflow execution engine | 15 | R1 | [Flow design](./modules/02-workflow-execution-engine.md) / [PDF](./modules/02-workflow-execution-engine.pdf) |
| 03. AI workflow builder & assistant | 17 | R1 | [Flow design](./modules/03-ai-workflow-builder-assistant.md) / [PDF](./modules/03-ai-workflow-builder-assistant.pdf) |
| 04. Integration management | 14 | R1 | [Flow design](./modules/04-integration-management.md) / [PDF](./modules/04-integration-management.pdf) |
| 05. Execution history & debugging | 14 | R1 | [Flow design](./modules/05-execution-history-debugging.md) / [PDF](./modules/05-execution-history-debugging.pdf) |
| 06. Credentials & security | 13 | R1 | [Flow design](./modules/06-credentials-security.md) / [PDF](./modules/06-credentials-security.pdf) |
| 07. Workflow templates & library | 11 | R2 | [Flow design](./modules/07-workflow-templates-library.md) / [PDF](./modules/07-workflow-templates-library.pdf) |
| 08. Teams & workspaces | 12 | R1 | [Flow design](./modules/08-teams-workspaces.md) / [PDF](./modules/08-teams-workspaces.pdf) |
| 09. Analytics & reporting | 13 | R2 | [Flow design](./modules/09-analytics-reporting.md) / [PDF](./modules/09-analytics-reporting.pdf) |
| 10. AI agents | 15 | R2 | [Flow design](./modules/10-ai-agents.md) / [PDF](./modules/10-ai-agents.pdf) |
| 11. Automation discovery & process mining | 8 | R4 | [Flow design](./modules/11-automation-discovery-process-mining.md) / [PDF](./modules/11-automation-discovery-process-mining.pdf) |
| 12. Workflow simulation & testing lab | 8 | R1 | [Flow design](./modules/12-workflow-simulation-testing-lab.md) / [PDF](./modules/12-workflow-simulation-testing-lab.pdf) |
| 13. Universal Integration Studio | 8 | R3 | [Flow design](./modules/13-universal-integration-studio.md) / [PDF](./modules/13-universal-integration-studio.pdf) |
| 14. Human tasks & approvals | 8 | R2 | [Flow design](./modules/14-human-tasks-approvals.md) / [PDF](./modules/14-human-tasks-approvals.pdf) |
| 15. Browser automation & RPA Studio | 8 | R4 | [Flow design](./modules/15-browser-automation-rpa-studio.md) / [PDF](./modules/15-browser-automation-rpa-studio.pdf) |
| 16. Document intelligence & automation | 8 | R2 | [Flow design](./modules/16-document-intelligence-automation.md) / [PDF](./modules/16-document-intelligence-automation.pdf) |
| 17. AI digital employees | 9 | R2 | [Flow design](./modules/17-ai-digital-employees.md) / [PDF](./modules/17-ai-digital-employees.pdf) |
| 18. Agency & white-label management | 8 | R3 | [Flow design](./modules/18-agency-white-label-management.md) / [PDF](./modules/18-agency-white-label-management.pdf) |
| 19. Automation marketplace | 8 | R3 | [Flow design](./modules/19-automation-marketplace.md) / [PDF](./modules/19-automation-marketplace.pdf) |
| 20. Local desktop automation agent | 8 | R4 | [Flow design](./modules/20-local-desktop-automation-agent.md) / [PDF](./modules/20-local-desktop-automation-agent.pdf) |
| 21. Data synchronization & migration | 8 | R2 | [Flow design](./modules/21-data-synchronization-migration.md) / [PDF](./modules/21-data-synchronization-migration.pdf) |
| 22. Omnichannel communication | 8 | R2 | [Flow design](./modules/22-omnichannel-communication.md) / [PDF](./modules/22-omnichannel-communication.pdf) |
| 23. Embedded automation SDK | 8 | R3 | [Flow design](./modules/23-embedded-automation-sdk.md) / [PDF](./modules/23-embedded-automation-sdk.pdf) |
| 24. Automation migration assistant | 8 | R1 | [Flow design](./modules/24-automation-migration-assistant.md) / [PDF](./modules/24-automation-migration-assistant.pdf) |
| 25. AI cost & model management | 8 | R2 | [Flow design](./modules/25-ai-cost-model-management.md) / [PDF](./modules/25-ai-cost-model-management.pdf) |
| 26. Mobile application | 8 | R2 | [Flow design](./modules/26-mobile-application.md) / [PDF](./modules/26-mobile-application.pdf) |
| 27. Industry automation solutions | 13 | R2 | [Flow design](./modules/27-industry-automation-solutions.md) / [PDF](./modules/27-industry-automation-solutions.pdf) |

## Shared quality gates

- Authorization and cross-workspace isolation are enforced at API, worker, artifact, credential, embedded and report boundaries.
- Versioned workflows and node contracts are pinned before execution. Graph mutations and review decisions are concurrency checked.
- A simulated run uses approved test/mocks and blocks actual external effects. Unsupported steps are explicitly identified.
- Actual operations persist receipts and stable logical IDs; durable waits, retries and cancellation preserve state and audit.
- Model calls and generated drafts remain scoped, validated and subject to user review and usage limits.

## References

- [Product feature strategy](../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf) defines the 27 product modules and four releases.
- [Technology architecture](../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf), [API draft](../project-documentation/fnF_OpenAPI.json), and [Database architecture](../project-documentation/04.fnF_Database_Architecture.pdf) define the technical domain boundaries.
- [Sprint plan](../project-documentation/SPRINTS.md) and [starter README](../README.md) define the initial delivery and existing prototype.
