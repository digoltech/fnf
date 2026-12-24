# 14. Human tasks & approvals

**Planned release:** R2  |  **Module priority:** Very High  |  **Feature groups:** 8

Create an employee inbox for work that needs a decision. A task stays visible until an authorized person completes it or an escalation rule applies.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Requester, assignee, approver, manager, operator |
| Entry point | Workspace > Tasks / Workflow approval node |
| Prerequisites | Authorized task policy, user/role assignments, waiting workflow version |
| Lifecycle | Pending → Assigned → Waiting → Approved/Rejected/Expired → Resumed/Closed |
| Relevant sprint tasks | 5.2,6.2 |
| Current repository baseline | No approval records or durable human waits. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [02. Workflow execution engine](./02-workflow-execution-engine.md), [08. Teams & workspaces](./08-teams-workspaces.md), [09. Analytics & reporting](./09-analytics-reporting.md), [17. AI digital employees](./17-ai-digital-employees.md), [26. Mobile application](./26-mobile-application.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

A workflow owner designs human decision points before publishing. At runtime an authorized employee opens an assigned task, submits a valid decision, and the system resumes the waiting workflow only when its completion rule is met.

```mermaid
flowchart TD
    A["Configure approval form, actors and completion rule"] --> B["Publish reviewed workflow and create assigned task"]
    B --> C{"Valid authorized decision before deadline?"}
    C -->|Yes| D["Record decision and evaluate approval path"]
    C -->|No| E["Keep waiting, escalate or request correction"]
    E --> B
    D --> F["Resume eligible execution with recorded decision"]
    F --> G["Review task history and manager workload"]
```

Decision forms, paths and assignments (14.02–14.04) define tasks at build time. Inboxes, deadlines and authenticated remote decisions (14.01, 14.05–14.07) operate on waiting task state. Dashboard (14.08) uses history and workload aggregates. Completion returns the immutable decision to workflow runtime.

The grouped journeys below provide the screen wireframes and domain handoffs. Each feature is detailed separately after the feature coverage table.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [14.01 Task inboxes](#feature-14-01) | Group personal and department work by status, priority, due date and responsible employee. | High | M14-F02 |
| [14.02 Decision forms](#feature-14-02) | Approve, reject or request changes. Collect completion fields, internal comments and supporting documents. | High | M14-F01 |
| [14.03 Approval paths](#feature-14-03) | Define conditional, sequential, parallel and multi-level approval chains with explicit completion rules. | High | M14-F01 |
| [14.04 Assignment](#feature-14-04) | Assign, reassign or temporarily delegate tasks. Show who currently owns the decision and who may act as backup. | High | M14-F01 |
| [14.05 Deadlines](#feature-14-05) | Send reminders, apply escalation rules and track service-level deadlines against business calendars. | High | M14-F02 |
| [14.06 Decision history](#feature-14-06) | Capture reviewer identity, decision time, approved payload and comments. Prevent a late reply from repeating an action. | High | M14-F02 |
| [14.07 Remote approvals](#feature-14-07) | Support mobile, email and WhatsApp decisions through authenticated, expiring requests. | Medium | M14-F02 |
| [14.08 Manager dashboard](#feature-14-08) | Summarize overdue tasks, completion times and workload by employee or department. | Medium | M14-F03 |

## Individual feature flows

<a id="feature-14-01"></a>

### Feature 14.01 — Task inboxes

**Purpose and scope.** Group personal and department work by status, priority, due date and responsible employee.

**Actor, entry and prerequisites.** Assigned employee or department manager enters Tasks > My inbox or Department inbox. Current membership and read grants must be valid.

**Priority and parent journey.** High, M14-F02.

**User-side flow**

1. **Open inbox and switch personal or allowed department scope.** Show visible tasks, priority, deadline, owner and current wait state, including empty state.
2. **Filter status, priority, date or title.** Query scoped records with stable ordering and matching authorized counts.
3. **Select task and inspect form, parent run and decision permissions.** Highlight current allowed actions or readonly completed state.
4. **Submit outcome or return to inbox.** Updated status/counts reflect server decision; remaining pending tasks link to workflow wait.

```mermaid
flowchart TD
    A["Open scoped task inbox"] --> B["Filter and select task detail"]
    B --> C{"Actor allowed to view and decide?"}
    C -->|Yes| D["Open actionable task decision form"]
    C -->|No| E["Show readonly or unavailable task and refresh"]
    E --> B
    D --> F["Reflect authoritative task state"]
```

**System behavior and state.** Inbox API applies current department/assignment grants on query/detail. List derives from persisted assignment, deadline and decision state with stable pagination.

**Edge cases and recovery**

- Task reassigned while inbox open. Refresh detail/new owner and remove old decision controls.
- Department filter matches tasks outside grant. Return only authorized records/counts, without names or totals from hidden scope.

**Acceptance check.** Filter overdue personal tasks, record decision on assigned task and move pending to completed without cross-department leakage.

<a id="feature-14-02"></a>

### Feature 14.02 — Decision forms

**Purpose and scope.** Approve, reject or request changes. Collect completion fields, internal comments and supporting documents.

**Actor, entry and prerequisites.** Workflow owner opens Approval node > Form designer; assignee later opens Tasks > Decision detail. Form schema and policy pinned to revision.

**Priority and parent journey.** High, M14-F01.

**User-side flow**

1. **Choose decisions and required completion fields, comments and document rules.** Preview shows action-specific required input and validation.
2. **Publish reviewed form and open triggered task as assignee.** Create task bound to exact form version showing permitted evidence/actions.
3. **Choose Approve, Reject or Request changes; enter fields and attach allowed evidence.** Client/API validate and preserve draft inputs on error.
4. **Confirm and inspect receipt.** Atomically record payload/decision/evidence, evaluate completion or reopen for changes as configured.

```mermaid
flowchart TD
    A["Design and publish decision form"] --> B["Reviewer enters decision fields and attachments"]
    B --> C{"Action and required fields authorized and valid?"}
    C -->|Yes| D["Record decision once and evaluate route"]
    C -->|No| E["Show field or permission error without completing"]
    E --> B
    D --> F["Display decision receipt and task state"]
```

**System behavior and state.** Pin form schema and outcomes to task. Validate actor, state, schema and artifact access in decision transaction, persist immutable decision ID and runtime outcome.

**Edge cases and recovery**

- Reject without required rationale or prohibited file. Highlight invalid field, apply file policy and leave pending.
- Request changes arrives after terminal completion. Return existing decision and disallow conflicting update.

**Acceptance check.** Reviewer cannot approve without required amount/document; valid decision stores evidence and routes waiting execution once.

<a id="feature-14-03"></a>

### Feature 14.03 — Approval paths

**Purpose and scope.** Define conditional, sequential, parallel and multi-level approval chains with explicit completion rules.

**Actor, entry and prerequisites.** Designer enters Approval node > Path designer with eligible assignees and versioned form.

**Priority and parent journey.** High, M14-F01.

**User-side flow**

1. **Choose sequential, parallel, conditional or multi-level path.** Show stages, dependencies, rejection/changes exits and invalid cycles.
2. **Configure conditions and completion rules such as all or any reviewer.** Validate unambiguous stage and escalation routes.
3. **Preview representative outcomes.** Simulate created tasks, waiting branches and completion/rejection without live notification.
4. **Publish valid path and inspect triggered run.** Create active-stage tasks, evaluate input and aggregate decisions before advancing according to pinned rule.

```mermaid
flowchart TD
    A["Build approval stages and conditions"] --> B["Preview paths and completion rules"]
    B --> C{"Every route and rule valid?"}
    C -->|Yes| D["Publish rule and evaluate stage decisions"]
    C -->|No| E["Highlight missing branch or conflicting rule"]
    E --> B
    D --> F["Resume run when terminal rule is met"]
```

**System behavior and state.** Proposed path graph pins stages, assignments, conditions and policy. Runtime serializes transitions and deduplicates task creation and terminal resume during concurrent votes.

**Edge cases and recovery**

- Condition references missing runtime value. Explicit blocked/waiting state shows missing field rather than choosing unknown branch.
- Parallel party rejects while another pending. Apply pinned fail-fast or collect-all rule, closing tasks only as specified.

**Acceptance check.** Three-stage conditional/parallel vote cannot resume before completion rule; reject follows configured route.

<a id="feature-14-04"></a>

### Feature 14.04 — Assignment

**Purpose and scope.** Assign, reassign or temporarily delegate tasks. Show who currently owns the decision and who may act as backup.

**Actor, entry and prerequisites.** Owner, manager or authorized assigner enters Task detail > Assignment; designer can assign in Approval node. Eligible members and backup/delegate list required.

**Priority and parent journey.** High, M14-F01.

**User-side flow**

1. **Choose owner or role and select allowed backup/delegate and interval.** Picker shows eligible members, availability/scope and effective dates.
2. **Confirm assignment.** Store assignment reason/history; owner sees pending task and authorized notification.
3. **Reassign or temporarily delegate when needed.** Check active assignment and actor, update owner/delegate epoch and retain history.
4. **Verify task inboxes and decide if authorized.** Old owner loses action eligibility where relevant; delegate can act within interval.

```mermaid
flowchart TD
    A["Choose eligible assignee and backup"] --> B["Confirm assignment or delegate period"]
    B --> C{"Current actor and target eligible?"}
    C -->|Yes| D["Update assignment and notify allowed owner"]
    C -->|No| E["Reject invalid target or stale ownership"]
    E --> B
    D --> F["Show effective owner and decision eligibility"]
```

**System behavior and state.** Store effective assignment history and current epoch. Decision and notification operations evaluate grants and delegation interval.

**Edge cases and recovery**

- Original assignee submits after reassignment. Reject stale assignment epoch and display changed owner.
- Delegation expires mid-task. Remove delegate permission at server and restore owner/backup according to policy.

**Acceptance check.** Eligible temporary delegate can decide only within interval; assignment history and expired permission remain visible.

<a id="feature-14-05"></a>

### Feature 14.05 — Deadlines

**Purpose and scope.** Send reminders, apply escalation rules and track service-level deadlines against business calendars.

**Actor, entry and prerequisites.** Designer or manager enters Approval node > Timing settings or Task detail > Deadline. Calendar, timezone and escalation policy required.

**Priority and parent journey.** High, M14-F02.

**User-side flow**

1. **Set deadline or duration, timezone and reminders.** Display computed business-time due date including holidays/weekends.
2. **Choose escalation owner/role and steps.** Validate recipient eligibility and pin schedule policy.
3. **Inspect countdown on pending task.** Schedule scoped reminder/escalation events, display overdue after expiry.
4. **Manager reviews escalation or allowed deadline update.** Record reason, recompute future timers and cancel superseded identities.

```mermaid
flowchart TD
    A["Set business-calendar due date and reminders"] --> B["Preview deadline and escalation policy"]
    B --> C{"Calendar, targets and schedule valid?"}
    C -->|Yes| D["Schedule deduplicated reminders and escalation"]
    C -->|No| E["Correct timezone or eligible escalation owner"]
    E --> B
    D --> F["Review pending or overdue state history"]
```

**System behavior and state.** Timer IDs include task, deadline revision/action. Scheduler uses pinned calendar/timezone and rechecks task before notification or assignment changes.

**Edge cases and recovery**

- Daylight-saving shift or holiday affects date. Display resolved UTC plus local timezone/calendar version; require explicit reschedule if changed.
- Task completes during reminder dispatch. Recheck terminal state and suppress reminder/escalation.

**Acceptance check.** Weekend-excluding calendar computes correct Monday due date, sends one reminder and escalates once if overdue, stops on completion.

<a id="feature-14-06"></a>

### Feature 14.06 — Decision history

**Purpose and scope.** Capture reviewer identity, decision time, approved payload and comments. Prevent a late reply from repeating an action.

**Actor, entry and prerequisites.** Reviewer or auditor opens Task detail > History with read grant for task and permitted evidence.

**Priority and parent journey.** High, M14-F02.

**User-side flow**

1. **Open decision timeline.** Load reviewer, server timestamp, action, approved payload digest, redacted comments/evidence links.
2. **Expand decision entry.** Verify artifact permissions and display original permitted fields linked to task/run revision.
3. **Inspect transition or retry interrupted decision response.** Resolve prior decision by logical request ID without duplicate vote or resume.
4. **Open terminal event and parent run.** Show immutable state/evidence for reconciliation or allowed export.

```mermaid
flowchart TD
    A["Open scoped decision history"] --> B["Inspect submitted evidence and decision receipt"]
    B --> C{"Task still eligible for this decision?"}
    C -->|Yes| D["Commit unique decision and transition"]
    C -->|No| E["Return original receipt or stale conflict"]
    E --> B
    D --> F["Show immutable decision and run link"]
```

**System behavior and state.** Decision records append-only with compare-and-set state and unique request IDs. Reads enforce current evidence grants and redaction.

**Edge cases and recovery**

- Reviewer double submits after slow response. Same idempotency key returns original receipt without duplicate event.
- Viewer loses document grant after decision. Show metadata with unavailable/redacted artifact link.

**Acceptance check.** Concurrent conflicting responses cannot create two terminal decisions; history shows accepted reviewer, payload and one resume.

<a id="feature-14-07"></a>

### Feature 14.07 — Remote approvals

**Purpose and scope.** Support mobile, email and WhatsApp decisions through authenticated, expiring requests.

**Actor, entry and prerequisites.** Reviewer receives configured mobile, email or WhatsApp notification. Authenticated account, task grant and expiring request required.

**Priority and parent journey.** Medium, M14-F02.

**User-side flow**

1. **Open approval link or mobile notification.** Verify signed expiring reference and request sign-in/identity check if needed; protect raw task contents.
2. **Review context, allowed outcomes and fields.** Check assignment, exact task/form revision and grant; stale link shows current state.
3. **Choose outcome and confirm via approved authenticated channel.** Validate expiry, nonce, actor and payload, then record only eligible decision.
4. **View receipt or return to inbox.** Display decision identity and updated state; replay resolves original result.

```mermaid
flowchart TD
    A["Open expiring approval request"] --> B["Authenticate and inspect current task"]
    B --> C{"Authenticated request current and eligible?"}
    C -->|Yes| D["Record approved decision and consume request"]
    C -->|No| E["Show expired, unauthorized or stale request"]
    E --> B
    D --> F["Display receipt and resume eligible execution"]
```

**System behavior and state.** Proposed gateway uses signed one-time reference bound to task/audience/expiry, authenticates actor and rechecks assignment at commit. Channel alone never conveys permission.

**Edge cases and recovery**

- Forwarded email link opened by another user. Reject identity mismatch without task disclosure.
- Late WhatsApp reply after expiry/completion. Return safe expired/current state without repeat action.

**Acceptance check.** Valid authenticated mobile decision completes once; forwarded, expired and replayed requests cannot create another decision.

<a id="feature-14-08"></a>

### Feature 14.08 — Manager dashboard

**Purpose and scope.** Summarize overdue tasks, completion times and workload by employee or department.

**Actor, entry and prerequisites.** Department lead enters Workspace > Tasks > Manager dashboard with authorized team aggregate and task history read grants.

**Priority and parent journey.** Medium, M14-F03.

**User-side flow**

1. **Select department/team, time range and status cohort.** Show scoped overdue count, median completion and workload, plus metric definitions.
2. **Drill into overdue/overloaded category.** Open matching permitted tasks with deadline/owner; hidden departments absent from totals.
3. **Inspect eligible task and choose reassignment or escalation.** Validate assignment/policy, record reason and refresh workload.
4. **Export or review updated metrics.** Record scope and snapshot timestamp, show no-data/incomplete period.

```mermaid
flowchart TD
    A["Select permitted department and time range"] --> B["Aggregate overdue and completion metrics"]
    B --> C{"Drilldown task and action authorized?"}
    C -->|Yes| D["Inspect or reassign with recorded reason"]
    C -->|No| E["Show scoped readonly or no data state"]
    E --> B
    D --> F["Refresh authorized dashboard and snapshot"]
```

**System behavior and state.** Aggregate permitted task/decision history by scope, completed times and due policy. Dashboard mutations use normal assignment/task APIs with audit events.

**Edge cases and recovery**

- Open tasks distort completion time. Exclude unresolved rows from completed median, show separate open aging and metric definition.
- Permission changes between charts and drilldown. Recheck grant, show unavailable scoped data and recompute authorized aggregates.

**Acceptance check.** Manager identifies overdue allowed tasks, drills into exact list and reassigns eligible task with audit trail and updated counts.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M14-F01 — Design approval and create task

![Functional flow diagram and primary screen wireframe for Design approval and create task](../assets/m14-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Node inspector | Add approval, choose form, role/assignee and approve/reject paths. | Validate exact task schema and outgoing ports; pin approval policy in workflow version. |
| 2. Approval path editor | Define sequence, escalation, delegation and deadlines. | Check each eligible approver, policy and deadline; prevent self-approval where required. |
| 3. Run waiting | Published workflow reaches approval node. | Atomically create task and first pending stage using run/step key; Temporal waits durably for decision. |
| 4. Inbox | Authorized assignee sees request and opens details. | Query only permitted tasks and display version, current stage, redacted context and deadline. |

### Error and alternate path

- **Condition:** No active eligible assignee or creation retried.
- **Recovery:** Route to configured escalation; deduplicate pending task by logical step and stage.

**Acceptance check.** One run creates one waiting task and cannot continue until recorded decision.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |
| GET /v1/workspaces/{workspace_id}/approval-requests | List approval requests |
| POST /v1/workspaces/{workspace_id}/approval-requests | Create approval request |
| GET /v1/workspaces/{workspace_id}/policies | List policies |
| POST /v1/workspaces/{workspace_id}/policies | Create policy |
| PATCH /v1/workspaces/{workspace_id}/policies/{id} | Update policy |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |

**Related target entities:** tasks, approval_requests, policies, runs.

**Interface details still to define.**

- The exact ordered stage and escalation DTO must be settled within approval_requests/tasks.
- Approval policy lifecycle and stage syntax require an explicit governed policy contract.
- workflows has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 14.02, 14.03, 14.04.

## Flow M14-F02 — Handle inbox and decision

![Functional flow diagram and primary screen wireframe for Handle inbox and decision](../assets/m14-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Inbox | Filter assigned, pending or overdue task and inspect form. | Return authorized assignments and latest pending stage with revision. |
| 2. Decision form | Enter decision, comment and required values on desktop/mobile. | Validate acting identity, eligibility and form schema; use idempotency key and reject stale stage. |
| 3. Decision receipt | Confirm decision and view history. | Atomically record one decision, advance stage or close task, emit signal/outbox for waiting run. |
| 4. Run link | Inspect resumed branch or next-stage pending status. | Temporal processes unique decision event, resumes appropriate path and records timeline. |

### Error and alternate path

- **Condition:** Another reviewer already decided, deadline passed or revoked access.
- **Recovery:** Return current state without second vote; allow eligible escalation only.

**Acceptance check.** Concurrent approval attempts give exactly one final decision, and the correct workflow branch resumes once.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |
| GET /v1/workspaces/{workspace_id}/approval-votes | List approval votes |
| POST /v1/workspaces/{workspace_id}/approval-votes | Create approval vote |
| GET /v1/workspaces/{workspace_id}/approval-requests | List approval requests |
| POST /v1/workspaces/{workspace_id}/approval-requests | Create approval request |
| GET /v1/workspaces/{workspace_id}/run-events | List run events |

**Related target entities:** tasks, approval_requests, approval_votes, run_events.

**Interface details still to define.**

- The exact ordered stage and escalation DTO must be settled within approval_requests/tasks.

**Feature groups covered** — 14.01, 14.05, 14.06, 14.07.

## Flow M14-F03 — Manager oversight and escalation

![Functional flow diagram and primary screen wireframe for Manager oversight and escalation](../assets/m14-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Manager dashboard | Inspect overdue tasks and owner workload. | Aggregate authorized stage states and deadline evidence. |
| 2. Manager dashboard | Review run context and eligible assignees. | Check manager grant and role selection; expose policy restrictions. |
| 3. Escalation | Reassign or escalate under policy. | Record assignment change and due policy; notify eligible recipient. |
| 4. History | Review decision, expiration and resumed outcome. | Link immutable votes, task events and run state for audit. |

### Error and alternate path

- **Condition:** No replacement approver available.
- **Recovery:** Mark escalated/blocked and keep workflow waiting until authorized resolution or policy expiry.

**Acceptance check.** Overdue task can be escalated without discarding history or letting an unauthorized manager decide.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |
| GET /v1/workspaces/{workspace_id}/approval-requests | List approval requests |
| POST /v1/workspaces/{workspace_id}/approval-requests | Create approval request |
| GET /v1/workspaces/{workspace_id}/approval-votes | List approval votes |
| POST /v1/workspaces/{workspace_id}/approval-votes | Create approval vote |
| GET /v1/workspaces/{workspace_id}/audit-log | List audit log |

**Related target entities:** tasks, approval_requests, approval_votes, audit_log.

**Interface details still to define.**

- The exact ordered stage and escalation DTO must be settled within approval_requests/tasks.

**Feature groups covered** — 14.08.

## Rules, state and acceptance

- One pending stage and one effective decision per stage. The API stores decision before signaling durable workflow; recheck actor and stage on each submit.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M14-F01 — One run creates one waiting task and cannot continue until recorded decision.
- [ ] M14-F02 — Concurrent approval attempts give exactly one final decision, and the correct workflow branch resumes once.
- [ ] M14-F03 — Overdue task can be escalated without discarding history or letting an unauthorized manager decide.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 17](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 02 Organizations & access, 03 Projects & governance, 09 Runtime & dispatch, 12 Human tasks & approvals, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
