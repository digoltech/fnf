# 26. Mobile application

**Planned release:** R2  |  **Module priority:** Medium  |  **Feature groups:** 8

Give operators a phone-based way to monitor workflows, approve requests and resolve failures. Prioritize short tasks that can be completed away from a desk.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Mobile operator, approver, supervisor, field user |
| Entry point | Mobile app > Home / Tasks / Runs |
| Prerequisites | Verified device/auth session, granted workspace access and mobile permission |
| Lifecycle | Signed out → Authenticated → Task/run view → Action pending → Confirmed/Failed |
| Relevant sprint tasks | R2 mobile approvals |
| Current repository baseline | No mobile app; devices/auth domains exist, mobile-specific screens proposed. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [02. Workflow execution engine](./02-workflow-execution-engine.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [08. Teams & workspaces](./08-teams-workspaces.md), [09. Analytics & reporting](./09-analytics-reporting.md), [10. AI agents](./10-ai-agents.md), [14. Human tasks & approvals](./14-human-tasks-approvals.md), [22. Omnichannel communication](./22-omnichannel-communication.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

The module flow begins from its product navigation entry point. The primary feature groups below define independent entry points and handoffs; the individual feature flows then expand each named operation.

```mermaid
flowchart TD
    A["Open mobile app and sign in"] --> B["Resolve device session and workspace"]
    B --> C["Restore scoped session and device trust"]
    C --> D{"Session and member grant valid?"}
    D -->|Yes| E["Choose Home, Runs, Tasks or Forms and inspect current state"]
    E --> F["Submit and receive authoritative receipt"]
    F --> G["Track next workflow status and dashboard"]
    D -->|No| H["Refresh/re-authenticate or preserve pending intent"]
    H --> C
```

### Module navigation and feature handoffs

- **M26-F01.** Run monitoring, Secure access, Dashboards.
- **M26-F02.** Quick actions, Tasks & approvals.
- **M26-F03.** Mobile forms, AI commands, Location events.

A feature can be opened independently from its relevant screen when its prerequisites are met. System transitions, access checks and failure paths follow the parent lifecycle rather than creating a separate execution engine.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [26.01 Run monitoring](#feature-26-01) | Inspect status, history, failed steps and workflow statistics. Receive push alerts for incidents relevant to the user. | High | M26-F01 |
| [26.02 Quick actions](#feature-26-02) | Start manual runs, stop eligible workflows and confirm consequential actions. Show the target workspace and input before submission. | High | M26-F02 |
| [26.03 Tasks & approvals](#feature-26-03) | Review assigned tasks, approve or reject requests and receive team notifications with links back to the original context. | High | M26-F02 |
| [26.04 Secure access](#feature-26-04) | Support biometric unlock and provider credential reconnection. Check server permissions again for each sensitive action. | High | M26-F01 |
| [26.05 Mobile forms](#feature-26-05) | Submit form entries, capture documents with the camera and scan QR codes with explicit device permissions. | High | M26-F03 |
| [26.06 AI commands](#feature-26-06) | Ask the assistant for summaries and dictate workflow commands. Show the planned action for confirmation. | Medium | M26-F03 |
| [26.07 Dashboards](#feature-26-07) | Show client-specific dashboards, operational statistics and business indicators in a phone-friendly layout. | Medium | M26-F01 |
| [26.08 Location events](#feature-26-08) | Offer opt-in location triggers with visible controls to pause or revoke permission. | Medium | M26-F03 |

## Individual feature flows

The following feature specifications expand the parent journeys into the user-facing interaction and corresponding backend behavior. Each flow is a proposed implementation contract for the named source feature.

<a id="feature-26-01"></a>

### Feature 26.01 — Run monitoring

**Purpose and result.** Inspect status, history, failed steps and workflow statistics. Receive push alerts for incidents relevant to the user.

**Actor.** Mobile operator or supervisor.

**Entry screen.** Mobile > Runs tab.

**Prerequisites.** Verified device/session, allowed project/run access.

**Priority and parent journey.** High · M26-F01.

**User-side journey and system behavior**

1. **Open Runs tab and select workspace and status filter.** Fetch scoped paginated run projection with timestamp, version and unread relevant incident alerts.
2. **Tap run to inspect active/failed step and redacted history.** Load pinned graph/step status using run ID; retrieve missed events from stored cursor.
3. **Refresh or open linked incident if permission allows.** Show authoritative current status, failure reason and permitted recovery route; record alert link state.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open Runs tab and select workspace and status filter"] --> B["Tap run to inspect active/failed step and redacted history"]
    B --> C{"Current run and permission available?"}
    C -->|Yes| D["Display run timeline and permitted next step"]
    C -->|No| E["Show stale/expired/access state"]
    E --> B
```

**Edge cases and recovery**

- **Offline after viewing running state.** Mark cached timestamp and avoid displaying a guessed terminal outcome; refresh after reconnect.
- **Operator loses project access.** Stop displaying protected detail and clear cached content for revoked scope.

**Acceptance criteria.** Mobile run status reflects server state, and missed updates recover after reconnect without leaking another workspace.

<a id="feature-26-02"></a>

### Feature 26.02 — Quick actions

**Purpose and result.** Start manual runs, stop eligible workflows and confirm consequential actions. Show the target workspace and input before submission.

**Actor.** Authorized mobile operator.

**Entry screen.** Mobile > Run detail > Quick actions.

**Prerequisites.** Eligible published version or controllable run state, correct role.

**Priority and parent journey.** High · M26-F02.

**User-side journey and system behavior**

1. **Open quick action sheet for manual start, stop or cancellation.** Display live server eligibility, selected version/environment and consequences; hide disallowed actions.
2. **Review inputs/reason and confirm action.** Validate current run revision/state, member permission and request idempotency key at API.
3. **Display authoritative receipt and refresh run detail.** Record accepted action and show queued/processing/completed status using durable event history.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open quick action sheet for manual start, stop or cancellation"] --> B["Review inputs/reason and confirm action"]
    B --> C{"Action still eligible and received once?"}
    C -->|Yes| D["Show confirmed or pending server status"]
    C -->|No| E["Refresh and resolve stale/denied action"]
    E --> B
```

**Edge cases and recovery**

- **Second supervisor cancels before tap.** Return updated terminal/canceling state; avoid duplicate control command.
- **Network disconnect occurs after submission.** Show pending outcome, query by stable operation ID before retry, avoid duplicate start.

**Acceptance criteria.** Quick action cannot create duplicate run or repeat completed cancellation if mobile retries.

<a id="feature-26-03"></a>

### Feature 26.03 — Tasks & approvals

**Purpose and result.** Review assigned tasks, approve or reject requests and receive team notifications with links back to the original context.

**Actor.** Mobile task assignee or approver.

**Entry screen.** Mobile > Tasks > Decision form.

**Prerequisites.** Current assignment, eligible decision stage and approved session.

**Priority and parent journey.** High · M26-F02.

**User-side journey and system behavior**

1. **Tap assigned task or authorized notification.** Fetch latest pending stage and redacted context after authentication, show due date and decision options.
2. **Enter approval/rejection and required comment or fields.** Validate form and current stage; present effect/next step and confirmation.
3. **Submit decision and inspect receipt/resumed status.** Commit one vote under idempotency and eligibility check, advance next stage or signal waiting run; refresh receipt.

**Feature decision flow**

```mermaid
flowchart TD
    A["Tap assigned task or authorized notification"] --> B["Enter approval/rejection and required comment or fields"]
    B --> C{"Current stage and decision accepted?"}
    C -->|Yes| D["Show recorded decision and resumed/pending next stage"]
    C -->|No| E["Show latest stage or request corrected form"]
    E --> B
```

**Edge cases and recovery**

- **Two reviewers submit at same time.** Accept one effective decision for stage; display existing receipt/state to stale participant.
- **Session revoked or task expires while open.** Reject decision with current phase/eligibility and refresh inbox.

**Acceptance criteria.** One mobile decision advances authorized stage once and stale submission does not create second vote.

<a id="feature-26-04"></a>

### Feature 26.04 — Secure access

**Purpose and result.** Support biometric unlock and provider credential reconnection. Check server permissions again for each sensitive action.

**Actor.** Mobile user and identity administrator.

**Entry screen.** Mobile > Profile > Security.

**Prerequisites.** Verified identity and approved device control.

**Priority and parent journey.** High · M26-F01.

**User-side journey and system behavior**

1. **Sign in and choose workspace, review optional biometric device unlock.** Authenticate through selected provider, bind scoped session/device identity, use protected local credential storage where implemented.
2. **Enable permitted unlock/session settings and inspect device list.** Require identity verification for sensitive setting changes; record device session/expiry without exposing secret.
3. **Open an expired authorized provider connection and select Reconnect.** Verify the member has credential-manager authority and route provider re-consent through the protected server-side connection flow; display restored health only after the server exchanges and vaults the authorized credential. Biometric unlock proves local device access but does not expand server grants.
4. **Sign out or revoke lost device and confirm.** Invalidate server session/device and clear protected local caches/credentials as appropriate.

**Feature decision flow**

```mermaid
flowchart TD
    A["Sign in and bind trusted device session"] --> B{"Identity and device verification valid?"}
    B -->|No| E["Require sign-in or revoke device"]
    B -->|Yes| C["Open security settings or provider reconnection"]
    C --> D{"Connection change authorized?"}
    D -->|Yes| F["Complete provider re-consent and verify vault status"]
    D -->|No| G["Show scoped owner/access-request action"]
    F --> H["Inspect session/device state or revoke"]
```

**Edge cases and recovery**

- **Lost phone or revoked session.** Server denies subsequent action/refresh; clear protected cached data when revocation observed.
- **Biometric enrollment changes.** Require fresh verified sign-in before re-enabling local unlock.
- **Mobile member lacks provider-connection authority.** Display the expired connection and owner-contact or access-request option, without exposing or rotating a protected secret.

**Acceptance criteria.** Revoked device cannot obtain new protected run/task details or perform mutation.

<a id="feature-26-05"></a>

### Feature 26.05 — Mobile forms

**Purpose and result.** Submit form entries, capture documents with the camera and scan QR codes with explicit device permissions.

**Actor.** Field user or mobile operator.

**Entry screen.** Mobile > Forms > Assigned form.

**Prerequisites.** Authorized form, supported file permission and project scope.

**Priority and parent journey.** High · M26-F03.

**User-side journey and system behavior**

1. **Open form and inspect required fields and instructions.** Load pinned schema, show validation and prefill only permitted values.
2. **Enter data, attach camera/file evidence or scan a QR code where the form supports scanning.** Request camera permission explicitly, decode only the approved format, validate the scanned value against the field schema, and preview rather than directly executing QR content. Validate files, size, required fields and safe local storage; show upload status.
3. **Submit when online and view accepted receipt.** Use stable submission ID, store file reference, validate schema and commit accepted event before dispatch.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open approved mobile form"] --> B["Fill fields and attach or scan permitted content"]
    B --> C{"File, QR and field validation pass?"}
    C -->|Yes| D["Submit once using stable submission ID"]
    D --> E["Display accepted event and run receipt"]
    C -->|No| F["Correct invalid field or resume permitted upload"]
    F --> B
```

**Edge cases and recovery**

- **Upload interrupted mid-transfer.** Resume approved session/file ID or cancel incomplete artifact; do not create partial accepted event.
- **Duplicate tap after uncertain network result.** Reuse submission ID and fetch existing receipt, not a second workflow start.
- **QR code is invalid, unsupported or contains a URL rather than expected data.** Show the format mismatch, leave the field unfilled, and offer manual entry; never execute arbitrary scanned content.

**Acceptance criteria.** Mobile form with image produces one accepted event; invalid fields and incomplete upload do not dispatch run.

<a id="feature-26-06"></a>

### Feature 26.06 — AI commands

**Purpose and result.** Ask the assistant for summaries and dictate workflow commands. Show the planned action for confirmation.

**Actor.** Mobile user.

**Entry screen.** Mobile > Assistant.

**Prerequisites.** Approved model, prompt context grants, workspace budget.

**Priority and parent journey.** Medium · M26-F03.

**User-side journey and system behavior**

1. **Open Assistant from run/workflow and enter or speak authorized question.** Confirm voice permission where needed, sanitize context and send only allowed model request.
2. **Review answer, suggested draft edit or clarified question.** Validate output, show assumptions and source reference; highlight unavailable model/tool or ambiguous interpretation.
3. **Accept suggestion to eligible draft/review screen.** Apply only explicit permitted draft change after revision validation; require standard publication process.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open Assistant from run/workflow and enter or speak authorized question"] --> B["Review answer, suggested draft edit or clarified question"]
    B --> C{"Response valid and draft action authorized?"}
    C -->|Yes| D["Review editable proposal or answer"]
    C -->|No| E["Clarify request or correct manually"]
    E --> B
```

**Edge cases and recovery**

- **Voice transcription ambiguous.** Show editable transcript before request; require user confirmation of consequential wording.
- **Assistant proposes action outside mobile session role.** Block tool/action and explain available scope; keep live workflow unchanged.

**Acceptance criteria.** Mobile AI command can suggest a draft change but cannot directly publish or bypass approval.

<a id="feature-26-07"></a>

### Feature 26.07 — Dashboards

**Purpose and result.** Show client-specific dashboards, operational statistics and business indicators in a phone-friendly layout.

**Actor.** Mobile manager and operator.

**Entry screen.** Mobile > Home > Dashboards.

**Prerequisites.** Authorized aggregate data and role-specific metrics.

**Priority and parent journey.** Medium · M26-F01.

**User-side journey and system behavior**

1. **Choose active workspace, period and dashboard.** Fetch scope-limited metrics with source timestamp and unknown values; adapt widgets to small screens.
2. **Tap metric to inspect trend and eligible underlying run/task.** Validate drill-down permission, show comparable measures and source state.
3. **Refresh dashboard and review recent alerts/notes.** Reconcile latest aggregates and label stale offline cache, route to actionable module where applicable.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose active workspace, period and dashboard"] --> B["Tap metric to inspect trend and eligible underlying run/task"]
    B --> C{"Aggregate available and current for user?"}
    C -->|Yes| D["Display metric and authorized detail"]
    C -->|No| E["Show no data/stale or restricted state"]
    E --> B
```

**Edge cases and recovery**

- **Offline dashboard snapshot.** Show last refresh timestamp, disable server-dependent actions until connected.
- **Metric contains another department's restricted detail.** Return only allowed aggregate and deny restricted record drill-down.

**Acceptance criteria.** Mobile dashboard displays authorized metrics with freshness and no unauthorized underlying record exposure.

<a id="feature-26-08"></a>

### Feature 26.08 — Location events

**Purpose and result.** Offer opt-in location triggers with visible controls to pause or revoke permission.

**Actor.** Field user and mobile form owner.

**Entry screen.** Mobile > Form automation > Location event.

**Prerequisites.** Purposed-bound device permission, approved form/trigger and policy.

**Priority and parent journey.** Medium · M26-F03.

**User-side journey and system behavior**

1. **Open location-enabled form or eligible trigger settings.** Explain specific purpose and optional/required location fields, request explicit device permission.
2. **Capture permitted location with time and preview.** Validate precision/range and link consent, avoid background tracking unless specifically configured/approved.
3. **Submit location event through authorized form/trigger and inspect receipt.** Normalize stable event ID, retain scoped data under policy and dispatch only after accepted event.
4. **Pause, resume or revoke location automation from device controls.** Stop new collection immediately when paused or revoked, update server trigger state, and require current permission and explicit consent before resuming.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open location-enabled form or trigger"] --> B{"Purpose-specific permission granted?"}
    B -->|Yes| C["Preview permitted position and timestamp"]
    C --> D{"Location event valid and current?"}
    D -->|Yes| E["Submit one event and inspect receipt"]
    D -->|No| F["Refresh position or correct optional field"]
    B -->|No| F
    E --> G["Pause or revoke collection when requested"]
    G --> H["Stop new events and require consent to resume"]
```

**Edge cases and recovery**

- **Location permission denied or disabled.** Do not collect position; allow optional flow or display required-field reason.
- **Stale GPS fix or duplicate device event.** Mark stale/invalid per rule, require refresh or return existing event receipt.
- **Location permission is revoked while a background trigger is active.** Stop location collection, surface the disabled trigger state, and reject subsequent protected events until the owner explicitly reauthorizes it.

**Acceptance criteria.** Location is captured only with explicit scope and repeated submission cannot create multiple accepted events.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M26-F01 — Secure mobile access and monitor

![Functional flow diagram and primary screen wireframe for Secure mobile access and monitor](../assets/m26-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Mobile sign-in | Authenticate account and choose workspace, opt into device unlock. | Verify session, device binding and membership; store protected credential material, set local unlock policy. |
| 2. Home | Inspect assigned metrics and active/failed runs. | Fetch scope-limited dashboard projection with freshness; do not cache sensitive payloads unnecessarily. |
| 3. Run detail | Open steps and redacted error history. | Recover missed updates from API/event cursor; display version and state eligible actions. |
| 4. Profile | Manage device access or sign out. | Revoke session/device where authorized, clear protected session/cache on sign-out. |

### Error and alternate path

- **Condition:** Session revoked or network unavailable.
- **Recovery:** Show stale/read-only status and require authentication for action; clear revoked access.

**Acceptance check.** Revoked mobile device cannot refresh run or task details.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/devices | List devices |
| POST /v1/devices | Create device |
| DELETE /v1/devices/{id} | Remove device |
| GET /v1/sessions | List sessions |
| DELETE /v1/sessions/{id} | Revoke session |
| GET /v1/workspaces | List workspaces |
| POST /v1/workspaces | Create workspace |
| PATCH /v1/workspaces/{id} | Update workspace |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |
| GET /v1/workspaces/{workspace_id}/run-events | List run events |
| GET /v1/workspaces/{workspace_id}/daily-metrics | List daily metrics |

**Related target entities:** devices, sessions, workspaces, runs, run_events, daily_metrics.

**Interface details still to define.**

- daily_metrics is the available aggregate domain; cost reconciliation and sparse-data rules need specification.

**Feature groups covered** — 26.01, 26.04, 26.07.

## Flow M26-F02 — Make quick operational decisions

![Functional flow diagram and primary screen wireframe for Make quick operational decisions](../assets/m26-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Task inbox | Open assigned pending task notification. | Fetch current stage and protected context after authentication, not from notification payload. |
| 2. Decision sheet | Enter required decision/comment and confirm. | Validate role, stage, form schema and idempotency key; record one decision. |
| 3. Runs | Select authorized manual run, cancellation or eligible retry. | Validate version, environment, state and current grants before dispatch; reconcile uncertain effects. |
| 4. Receipt | Inspect confirmed decision and resumed run path. | Show latest server receipt and durable status; do not report success without response. |

### Error and alternate path

- **Condition:** Offline, stale stage or action already completed.
- **Recovery:** Keep pending local intent where safe without auto-repeat; reload server state and require confirmation for uncertain action.

**Acceptance check.** Two mobile approvals cannot advance a task twice and stale run action shows updated status.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |
| POST /v1/workspaces/{workspace_id}/runs/{id}/retry | Retry a failed run |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |
| GET /v1/workspaces/{workspace_id}/approval-votes | List approval votes |
| POST /v1/workspaces/{workspace_id}/approval-votes | Create approval vote |
| GET /v1/workspaces/{workspace_id}/run-events | List run events |

**Related target entities:** runs, tasks, approval_requests, approval_votes, run_events.

**Feature groups covered** — 26.02, 26.03.

## Flow M26-F03 — Collect field input and invoke AI

![Functional flow diagram and primary screen wireframe for Collect field input and invoke AI](../assets/m26-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Mobile form | Select approved form and enter required data or photo. | Validate input, file type/size and scope; keep local unsent preview with safe storage policy. |
| 2. Location event | Choose optional event and grant purpose-bound location permission. | Capture permitted data only, attach consent and event ID, respect disabled permission. |
| 3. Submit | Review payload and send once online. | Persist accepted event by stable submission ID, validate schema and trigger authorized workflow. |
| 4. Assistant | Ask about permitted run or draft change. | Send filtered context to approved AI gateway, show response/proposed action for review, no unapproved live mutation. |

### Error and alternate path

- **Condition:** Upload interrupted, invalid field or location permission denied.
- **Recovery:** Resume safely by file/submission ID, correct field or allow form path without location when optional.

**Acceptance check.** Mobile form retries produce one accepted event; location is collected only with explicit scope.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/triggers | List triggers |
| POST /v1/workspaces/{workspace_id}/triggers | Create trigger |
| PATCH /v1/workspaces/{workspace_id}/triggers/{id} | Update trigger |
| GET /v1/forms/{slug} | Read a public form |
| POST /v1/workspaces/{workspace_id}/forms | Create form |
| PATCH /v1/workspaces/{workspace_id}/forms/{id} | Update form |
| POST /v1/forms/{slug}/submit | Submit a public form |
| GET /v1/workspaces/{workspace_id}/inbound-events | List inbound events |

**Related target entities:** triggers, forms, inbound_events.

**Interface details still to define.**

- files has no dedicated matching operation in the selected domains. Confirm interface design before implementation.
- ai-requests has no dedicated matching operation in the selected domains. Confirm interface design before implementation.
- device-events has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 26.05, 26.06, 26.08.

## Rules, state and acceptance

- Mobile is a client of the same workspace/API/task contracts. Dedicated device UX and notification APIs may need additions; server remains authoritative.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M26-F01 — Revoked mobile device cannot refresh run or task details.
- [ ] M26-F02 — Two mobile approvals cannot advance a task twice and stale run action shows updated status.
- [ ] M26-F03 — Mobile form retries produce one accepted event; location is collected only with explicit scope.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 29](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 01 Identity & sessions, 02 Organizations & access, 08 Triggers, schedules & forms, 09 Runtime & dispatch, 10 Steps, retries & incidents, 12 Human tasks & approvals, 14 Agents, tools & chat, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
