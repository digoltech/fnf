# 20. Local desktop automation agent

**Planned release:** R4  |  **Module priority:** Medium–High  |  **Feature groups:** 8

Connect approved computers, local files and private systems to cloud workflows. Start with Windows and add macOS and Linux after validating device controls.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Device owner, workspace admin, workflow builder, runner operator |
| Entry point | Workspace > Devices > Enroll / Desktop agent |
| Prerequisites | Approved device, user consent, scoped permissions, allowed folders/connectors |
| Lifecycle | Unenrolled → Enrolled → Online/Offline → Job leased → Completed/Failed → Revoked |
| Relevant sprint tasks | R4 desktop agent |
| Current repository baseline | No local agent implementation. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [02. Workflow execution engine](./02-workflow-execution-engine.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [06. Credentials & security](./06-credentials-security.md), [15. Browser automation & RPA Studio](./15-browser-automation-rpa-studio.md), [21. Data synchronization & migration](./21-data-synchronization-migration.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

A workspace admin enrolls an approved device and local owner consents to bounded resources. The authenticated outbound agent reports capabilities and health, then receives only scoped jobs or local-event trigger configurations. Offline tasks reconcile safely on reconnect and completion returns permitted outputs.

```mermaid
flowchart TD
    A["Open devices and create scoped enrollment challenge"] --> B["Install authenticated agent and consent to local capabilities"]
    B --> C{"Device identity consent and connection valid?"}
    C -->|Yes| D["Configure permitted local triggers or dispatch scoped jobs"]
    C -->|No| E["Resolve expired challenge, missing consent or unhealthy session"]
    E --> B
    D --> F["Execute bounded action with offline queue and event records"]
    F --> G["Verify completion and inspect logs, revoke access when needed"]
```

Device enrollment and authenticated cloud connection (20.01–20.02) are prerequisites for local file triggers/private data configuration (20.03–20.04). Clipboard access (20.07) requires separately granted workflow consent. Offline queue and desktop actions (20.05–20.06) enable execution under signed job leases. Platform expansion (20.08) defines a capability-aware agent architecture and secure upgrades across supported platforms.

The grouped journeys below provide the screen wireframes and domain handoffs. Each feature is detailed separately after the feature coverage table.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [20.01 Device enrollment](#feature-20-01) | Register devices, assign an owner and specify allowed folders, applications, printers and network resources. | High | M20-F01 |
| [20.02 Cloud connection](#feature-20-02) | Maintain an authenticated, outbound-only connection. Show agent health, version and recent execution logs. | High | M20-F01 |
| [20.03 Local file triggers](#feature-20-03) | Watch selected folders and process local files and Excel documents according to explicit rules. | High | M20-F02 |
| [20.04 Private data sources](#feature-20-04) | Connect approved local databases and internal APIs without exposing them as public endpoints. | High | M20-F02 |
| [20.05 Offline queue](#feature-20-05) | Retain permitted tasks while offline, expire stale work and reconcile completed operations after reconnection. | High | M20-F03 |
| [20.06 Desktop actions](#feature-20-06) | Send desktop notifications, automate approved applications and browser tasks, and print local documents. | Medium | M20-F03 |
| [20.07 Clipboard access](#feature-20-07) | Require explicit permission for each clipboard workflow and avoid logging sensitive content. | Medium | M20-F02 |
| [20.08 Platform expansion](#feature-20-08) | Use Tauri with React and TypeScript, Rust system integration, Python automation, secure WebSockets and SQLite for local state. | Medium | M20-F01 |

## Individual feature flows

<a id="feature-20-01"></a>

### Feature 20.01 — Device enrollment

**Purpose and scope.** Register devices, assign an owner and specify allowed folders, applications, printers and network resources.

**Actor, entry and prerequisites.** Workspace admin opens Devices > Add device; device owner opens installed desktop agent. Authorized organization, device installation policy and owner consent required.

**Priority and parent journey.** High, M20-F01.

**User-side flow**

1. **Create enrollment challenge with device name/owner and allowed folders, applications, printers and network resources.** Generate short-lived single-use scoped challenge and pending inventory row.
2. **Owner installs approved agent and authenticates challenge.** Agent presents local capability/access consent, workspace name and requested resources before registering keys.
3. **Confirm only selected permissions and send device capability manifest.** Cloud verifies challenge, owner and identity, binds device key/workspace and records consent; partial/denied resources stay unavailable.
4. **Run connectivity/capability test and inspect inventory.** Display enrolled/online/unavailable scopes and enable only eligible job claims; admin may renew/revoke.

```mermaid
flowchart TD
    A["Create scoped one use enrollment challenge"] --> B["Owner accepts bounded local resources and binds key"]
    B --> C{"Challenge identity and consent valid?"}
    C -->|Yes| D["Enroll device and verify capabilities"]
    C -->|No| E["Reject expired challenge or denied resource"]
    E --> B
    D --> F["Show eligible runner inventory entry"]
```

**System behavior and state.** Enrollment binds unique device key, workspace/owner, consent and capability manifest via expiring challenge. Revocation and consent changes affect future claims and per-action checks.

**Edge cases and recovery**

- Challenge reused or expired. Reject second registration and require new authorized challenge without granting access.
- Owner declines folder or printer consent. Device may enroll with lesser scope if policy allows, but affected operations remain unavailable.

**Acceptance check.** Enroll one device with a single approved folder and printer, deny second folder and verify jobs cannot claim beyond consent.

<a id="feature-20-02"></a>

### Feature 20.02 — Cloud connection

**Purpose and scope.** Maintain an authenticated, outbound-only connection. Show agent health, version and recent execution logs.

**Actor, entry and prerequisites.** Device owner opens Desktop Agent > Connection and workspace admin opens Devices > Health. Enrolled unrevoked device and allowed outbound endpoint required.

**Priority and parent journey.** High, M20-F01.

**User-side flow**

1. **Start agent and inspect cloud connection state.** Agent initiates authenticated outbound secure connection using device identity; no inbound listener opened.
2. **Review heartbeat, version and declared capabilities in device detail.** Cloud validates authenticated heartbeat and records freshness, reported version and status with timestamps.
3. **Inspect execution log summary and run connection test.** Show authorized redacted job progress and connectivity diagnostics, with explicit offline/stale state if heartbeat overdue.
4. **Renew credentials or revoke unhealthy device where authorized.** Rotate device identity safely or mark revoked and reject subsequent connection/job leases.

```mermaid
flowchart TD
    A["Connect from enrolled desktop agent"] --> B["Authenticate outbound session and send heartbeat"]
    B --> C{"Identity, heartbeat and version acceptable?"}
    C -->|Yes| D["Mark device online and advertise capabilities"]
    C -->|No| E["Show offline revoked or upgrade required state"]
    E --> B
    D --> F["Inspect scoped logs or renew connection"]
```

**System behavior and state.** Authenticated connection uses device-specific keys and encrypted transport. Health derives from verified heartbeat timestamp and reported capability/version, while log viewers check current authorization/redaction.

**Edge cases and recovery**

- Network drops and heartbeat expires. Mark offline/stale and make online-only claims unavailable; keep bounded eligible queue state.
- Revoked device attempts reconnect or old credential after rotation. Reject session, no job contents returned, update audit event.

**Acceptance check.** Agent connects outbound with authenticated heartbeat, dashboard shows version and last seen, and revoked identity cannot reconnect or claim jobs.

<a id="feature-20-03"></a>

### Feature 20.03 — Local file triggers

**Purpose and scope.** Watch selected folders and process local files and Excel documents according to explicit rules.

**Actor, entry and prerequisites.** Builder enters Trigger setup > Local file; owner-consented enrolled device and allowed directory with read/event permission required.

**Priority and parent journey.** High, M20-F02.

**User-side flow**

1. **Select device, allowed watched folder, event types and file patterns such as Excel.** Display canonical approved path and capabilities; reject paths outside scope.
2. **Configure debounce, filters, stable-file readiness and mapping for permitted document data.** Validate rule and explicit upload/processing scope, preview sample event schema and file size limits.
3. **Test by creating approved sample file event.** Agent waits for file stability, derives logical event ID and scoped ref, redacts permitted data and reports sample.
4. **Activate after passing trigger test.** Bind device/path rule to approved workflow version and emit deduplicated future events with state/health shown.

```mermaid
flowchart TD
    A["Select consented folder and file event rule"] --> B["Configure filters stability and event mapping"]
    B --> C{"Scope file readiness and sample valid?"}
    C -->|Yes| D["Activate versioned local trigger"]
    C -->|No| E["Correct path denied or incomplete file"]
    E --> B
    D --> F["Emit deduplicated permitted event to runtime"]
```

**System behavior and state.** Agent stores approved canonical folder rule, filters, stability condition and logical event identity. Local reads enforce current consent and output scope; cloud validates event/device/workflow version and deduplicates.

**Edge cases and recovery**

- A symlink or relative path escapes approved folder. Resolve canonical path before read and reject without uploading content.
- File created while still writing or repeatedly changed. Debounce and wait stable; use event identity to suppress duplicate processing and expose retry state.

**Acceptance check.** Create allowed Excel file and observe one normalized workflow event after stability; outside folder or replayed event creates no unauthorized run.

<a id="feature-20-04"></a>

### Feature 20.04 — Private data sources

**Purpose and scope.** Connect approved local databases and internal APIs without exposing them as public endpoints.

**Actor, entry and prerequisites.** Builder and device owner enter Local data source configuration. Enrolled online-capable agent, approved local database/internal API and scoped credentials required.

**Priority and parent journey.** High, M20-F02.

**User-side flow**

1. **Select authorized device, private DB or internal API and local connection permission.** Display allowed target manifest and credential method, never publish public listener or expose local secrets.
2. **Define permitted operation/input schema, output fields and egress mapping.** Validate target allowlist, operation permissions and maximum result sizes; write operations require explicit grants.
3. **Run local connection and sample query/test against approved test dataset/endpoint.** Agent executes bounded test locally, returns only permitted redacted output and status; show timeout or scope errors.
4. **Save validated connector binding and activate eligible workflow.** Store device/operation capability and local secret reference, dispatch only signed scoped requests.

```mermaid
flowchart TD
    A["Choose approved private database or API"] --> B["Define operation schema and egress limits"]
    B --> C{"Local target credential scope and test valid?"}
    C -->|Yes| D["Save permitted private source binding"]
    C -->|No| E["Block target or reconnect locally and retest"]
    E --> B
    D --> F["Dispatch scoped local query from workflow"]
```

**System behavior and state.** Cloud stores operation metadata and scoped binding, local agent holds protected credential reference and validates each lease, destination and permitted result egress; record logical operation outcome.

**Edge cases and recovery**

- Internal API redirects to host outside allowlist or query accesses unapproved table. Reject local call and report denied target/operation without data egress.
- Database connection unavailable or sample response includes prohibited fields. Show test failure and correct scope/mapping; no public endpoint fallback.

**Acceptance check.** An approved read-only DB query runs locally and returns allowed columns; unapproved table/write operation blocked, no public inbound endpoint.

<a id="feature-20-05"></a>

### Feature 20.05 — Offline queue

**Purpose and scope.** Retain permitted tasks while offline, expire stale work and reconcile completed operations after reconnection.

**Actor, entry and prerequisites.** Operator enters Jobs > Queue for enrolled device with offline-safe action policy. Device may disconnect, and work must have expiry and logical job ID.

**Priority and parent journey.** High, M20-F03.

**User-side flow**

1. **Dispatch job with approved version, expiry, idempotency and offline eligibility.** Broker validates device scope, shows queued until eligible signed claim.
2. **Agent receives/queues eligible job before or after connectivity loss according to local policy.** Persist job state securely with expiry and lease; show local offline indicator and hold actions requiring live authorization.
3. **Reconnect and inspect queued items.** Verify current device grants, expiry and lease, reconcile previously run effects before claiming eligible work; reject stale work.
4. **Confirm result from authorized device and review reconciled attempts.** Deduplicate completion and update cloud execution, link uncertain or expired tasks to operator review.

```mermaid
flowchart TD
    A["Create expiring offline eligible job"] --> B["Queue or retain signed work during disconnect"]
    B --> C{"Reconnected job current and effect identity known?"}
    C -->|Yes| D["Reconcile or execute eligible bounded job"]
    C -->|No| E["Expire revoke or hold uncertain effect for review"]
    E --> B
    D --> F["Store single confirmed completion and resume workflow"]
```

**System behavior and state.** Proposed broker tracks durable job ID, lease, expiry and intent/effect status. Local SQLite queues only approved payload/metadata with protected storage; reconnect uses verified claims and idempotent reconciliation.

**Edge cases and recovery**

- Job expires while offline. Agent refuses execution on reconnect and cloud marks expired/blocked with no side effect.
- Action completed before network cut but receipt lost. Reconcile local result and provider reference before any retry, accept existing completion once.

**Acceptance check.** Queue offline-safe work, reconnect before expiry and complete once; expired and already-completed jobs never execute again.

<a id="feature-20-06"></a>

### Feature 20.06 — Desktop actions

**Purpose and scope.** Send desktop notifications, automate approved applications and browser tasks, and print local documents.

**Actor, entry and prerequisites.** Builder configures Local desktop action or dispatches Job plan. Approved enrolled device, allowed application/printer and owner consent required.

**Priority and parent journey.** Medium, M20-F03.

**User-side flow**

1. **Choose notification, approved application action, browser recipe or print document.** Show capability-specific inputs, target allowlist, document ref and side effect preview.
2. **Configure mapped data, action limits and target app/printer, then test.** Validate type/size and local permission; show test result or human review requirement without unrestricted UI automation.
3. **Confirm eligible job and inspect live status.** Signed job claims current scope, local agent checks foreground target and permissions before effect; show accepted/sent/printed or uncertain status.
4. **Review completion and allowed output evidence.** Persist action receipt, no duplicate side effect and linked workflow result or blocked/manual review.

```mermaid
flowchart TD
    A["Choose permitted notification application browser or print action"] --> B["Review target and input scope with local test"]
    B --> C{"Capability consent and safe target verified?"}
    C -->|Yes| D["Execute scoped signed desktop action"]
    C -->|No| E["Reject unavailable app printer or consent"]
    E --> B
    D --> F["Record actual effect and permitted evidence"]
```

**System behavior and state.** Typed desktop action contract specifies target application/printer, input object ref and effect identity. Local checks current consent and target context immediately before execution; completion reconciled once.

**Edge cases and recovery**

- Printer offline or output file unavailable. Block before print and show target status; allow safe retry when restored.
- Agent loses foreground application/target or print confirmation ambiguous. Stop, capture permitted evidence and hold uncertain effect rather than repeat.

**Acceptance check.** Agent prints one allowed document to approved printer and sends scoped notification, rejects unauthorized app/action and reports actual completion or uncertainty.

<a id="feature-20-07"></a>

### Feature 20.07 — Clipboard access

**Purpose and scope.** Require explicit permission for each clipboard workflow and avoid logging sensitive content.

**Actor, entry and prerequisites.** Builder enters Local trigger/action > Clipboard permission; local owner must consent for this exact workflow and allowed operation purpose.

**Priority and parent journey.** Medium, M20-F02.

**User-side flow**

1. **Choose clipboard read or write and mapped field with intended use.** UI explains requested access, data classification and retention restriction; control disabled until explicit consent.
2. **Owner grants permitted operation for workflow/device/version.** Agent stores scoped capability policy, showing active or denied state; other workflows remain unable to use clipboard.
3. **Run synthetic test and inspect redacted output status.** Local agent checks current grant immediately, limits content type/size and returns only allowed output/masked evidence.
4. **Revoke or complete workflow action.** Record permission/effect status without sensitive clipboard content; prevent further access after grant withdrawn.

```mermaid
flowchart TD
    A["Declare specific clipboard operation and purpose"] --> B["Request local owner consent and test safe input"]
    B --> C{"Exact workflow clipboard grant active?"}
    C -->|Yes| D["Read or write bounded permitted clipboard content"]
    C -->|No| E["Block without consent or prohibited content"]
    E --> B
    D --> F["Record status without sensitive log content"]
```

**System behavior and state.** Store consent per device/workflow version and read/write operation, content policy and expiry. Evaluate permission at access; use minimized transient handling and log only redacted status.

**Edge cases and recovery**

- Clipboard holds password, token or prohibited format. Skip or redact according to policy and report blocked sensitive content, no raw diagnostic logging.
- Another workflow tries to reuse grant or owner revokes mid-run. Reject exact scope mismatch/revocation before access and show need for fresh consent.

**Acceptance check.** Clipboard step runs only with explicit workflow-local consent; denied scope and secret-containing clipboard do not leak contents into logs.

<a id="feature-20-08"></a>

### Feature 20.08 — Platform expansion

**Purpose and scope.** Use Tauri with React and TypeScript, Rust system integration, Python automation, secure WebSockets and SQLite for local state.

**Actor, entry and prerequisites.** Device owner/admin enters Agent versions and platform support. Approved release channel, supported operating system and version compatibility matrix required.

**Priority and parent journey.** Medium, M20-F01.

**User-side flow**

1. **Choose supported OS installer/version and inspect capability matrix.** Inventory lists only compatible platform builds with signed artifacts and expected capabilities; unsupported features explicitly disabled.
2. **Install/upgrade approved agent and confirm device consent.** Verify release integrity, migrate local state safely and preserve device identity/permission boundaries or request re-enrollment where required.
3. **Run connectivity and capability regression tests.** Check secure WebSocket auth, Rust/OS adapters, Python automation runtime and SQLite queue/retention migrations with permitted synthetic job.
4. **Review version status and accept or hold deployment.** Report online/version/capabilities and compatible claim eligibility; failed update stays blocked or returns to approved recovery build.

```mermaid
flowchart TD
    A["Select supported platform and signed agent build"] --> B["Install and verify runtime adapters and local state"]
    B --> C{"Version and capability regression checks pass?"}
    C -->|Yes| D["Advertise verified eligible capabilities"]
    C -->|No| E["Hold unsupported or failed upgrade for recovery"]
    E --> B
    D --> F["Inspect health and compatible job eligibility"]
```

**System behavior and state.** Proposed architecture uses Tauri/React UI, Rust OS integration, Python automation, secure WebSocket and SQLite state. Versioned capability manifest and signed releases drive compatibility checks, secure migration and eligible job claims.

**Edge cases and recovery**

- OS lacks printer/accessibility capability. Show unsupported and prevent matching job claim instead of claiming feature parity.
- Offline queue migration interrupted or release integrity fails. Hold upgrade, recover approved prior state/build without executing stale queued work.

**Acceptance check.** Supported platform reports authenticated healthy agent, capability-scoped test succeeds and incompatible desktop action never becomes eligible after upgrade.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M20-F01 — Enroll device and establish connection

![Functional flow diagram and primary screen wireframe for Enroll device and establish connection](../assets/m20-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Device inventory | Admin creates enrollment for Windows device. | Issue single-use short-lived scoped enrollment challenge; record pending device owner. |
| 2. Desktop setup | Install agent, authenticate enrollment and review permission requests. | Bind device identity and key to workspace; confirm local owner consent and capability manifest. |
| 3. Connection status | Agent establishes authenticated cloud connection and heartbeat. | Verify credentials, report supported files/desktop capabilities and platform version. |
| 4. Devices | Test connection and revoke/renew if needed. | Record health and rotate identity safely; reject revoked device and subsequent claims. |

### Error and alternate path

- **Condition:** Enrollment expired, unsupported platform or connection fails.
- **Recovery:** Keep unpaired/offline state; create replacement challenge and troubleshoot connectivity.

**Acceptance check.** A revoked or unpaired device cannot claim a cloud job.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/runner-devices | List runner devices |
| POST /v1/workspaces/{workspace_id}/runner-devices | Create runner device |
| DELETE /v1/workspaces/{workspace_id}/runner-devices/{id} | Remove runner device |
| GET /v1/workspaces/{workspace_id}/device-events | List device events |
| POST /v1/workspaces/{workspace_id}/device-events | Create device event |

**Related target entities:** runner_devices, device_events.

**Feature groups covered** — 20.01, 20.02, 20.08.

## Flow M20-F02 — Configure local file and private system triggers

![Functional flow diagram and primary screen wireframe for Configure local file and private system triggers](../assets/m20-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Trigger setup | Choose device and permitted folder/private data connector. | Check declared capabilities, scoped paths and approved egress policy. |
| 2. Local setup | Define events, format, filters and data mapping; request clipboard need separately. | Require explicit local consent and permission boundaries; validate patterns and test input. |
| 3. Test | Generate sample local event or read a fixture. | Normalize event with stable ID and reference; redact and upload only permitted data. |
| 4. Activation | Enable trigger when test passes. | Bind to approved workflow/version, recheck device state and deduplicate delivered events. |

### Error and alternate path

- **Condition:** Folder outside allowlist, clipboard permission absent, or private database inaccessible.
- **Recovery:** Block access, show exact permission/setup issue; keep inactive.

**Acceptance check.** Only explicitly allowed file events create one workflow run per event.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/recipes | List recipes |
| POST /v1/workspaces/{workspace_id}/recipes | Create recipe |
| GET /v1/workspaces/{workspace_id}/runner-devices | List runner devices |
| POST /v1/workspaces/{workspace_id}/runner-devices | Create runner device |
| GET /v1/workspaces/{workspace_id}/device-events | List device events |
| POST /v1/workspaces/{workspace_id}/device-events | Create device event |
| GET /v1/workspaces/{workspace_id}/runner-jobs | List runner jobs |
| POST /v1/workspaces/{workspace_id}/runner-jobs | Dispatch a runner job |

**Related target entities:** recipes, runner_devices, device_events, runner_jobs.

**Feature groups covered** — 20.03, 20.04, 20.07.

## Flow M20-F03 — Dispatch locally, handle offline and finish

![Functional flow diagram and primary screen wireframe for Dispatch locally, handle offline and finish](../assets/m20-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Job plan | Build local file/desktop action with allowed inputs and output. | Validate recipe, permission and device capability, persist job ID and expiry. |
| 2. Dispatch | Choose online device or queue offline job. | Cloud broker makes job claimable with unique lease; offline queue cannot execute expired tasks. |
| 3. Agent job | Device claims, checks local policy and executes bounded action. | Emit authenticated progress, capture permitted evidence, use idempotency key for logical effects. |
| 4. Completion | Inspect returned artifact and final state. | Verify ownership and lease, store completion once and resume workflow. |

### Error and alternate path

- **Condition:** Device lost connectivity after acting or lease expired.
- **Recovery:** Reconcile local evidence/status on reconnect; block blind replay or expired work.

**Acceptance check.** Offline work resumes only within policy and repeated completion receipt is accepted once.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/runner-jobs | List runner jobs |
| POST /v1/workspaces/{workspace_id}/runner-jobs | Dispatch a runner job |
| POST /v1/workspaces/{workspace_id}/runner-jobs/{id}/claim | Claim an assigned job |
| GET /v1/workspaces/{workspace_id}/runner-artifacts | List runner artifacts |
| POST /v1/workspaces/{workspace_id}/runner-artifacts | Create runner artifact |
| GET /v1/workspaces/{workspace_id}/device-events | List device events |
| POST /v1/workspaces/{workspace_id}/device-events | Create device event |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |

**Related target entities:** runner_jobs, runner_artifacts, device_events, runs.

**Feature groups covered** — 20.05, 20.06.

## Rules, state and acceptance

- Use device revocation, least privilege and per-job file/origin allowlists. Local runner is separate trust boundary; owner controls desktop access.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M20-F01 — A revoked or unpaired device cannot claim a cloud job.
- [ ] M20-F02 — Only explicitly allowed file events create one workflow run per event.
- [ ] M20-F03 — Offline work resumes only within policy and repeated completion receipt is accepted once.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 23](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 07 Connections & secrets, 08 Triggers, schedules & forms, 09 Runtime & dispatch, 10 Steps, retries & incidents, 24 Desktop, browser & sandbox.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
