# 08. Teams & workspaces

**Planned release:** R1  |  **Module priority:** High  |  **Feature groups:** 12

Keep client work separate and ensure every live automation has a responsible owner and a backup.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Organization owner, workspace admin, project owner, member, reviewer |
| Entry point | Switcher > Workspaces > Members / Departments / Settings |
| Prerequisites | Verified identity and management scope |
| Lifecycle | Workspace created → Membership active → Grant adjusted → Revoked |
| Relevant sprint tasks | 1.4–1.6,5.7,5.11,6.4 |
| Current repository baseline | Private account library; no shared tenants. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [06. Credentials & security](./06-credentials-security.md), [09. Analytics & reporting](./09-analytics-reporting.md), [14. Human tasks & approvals](./14-human-tasks-approvals.md), [18. Agency & white-label management](./18-agency-white-label-management.md), [23. Embedded automation SDK](./23-embedded-automation-sdk.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

An organization owner selects a workspace, establishes business departments and creates projects for each relevant team or isolated client. Workspace administration assigns accountable owners, membership grants, approval paths and optional spending budgets. Members work within approved projects, collaborate on draft revisions, discuss decisions, and receive maintenance assignments. Production publication follows its configured review hierarchy. Administration tracks activity, regularly reviews access and manages offboarding by transferring ownership and reconnecting integrations. A new workspace may be cloned from approved sanitized configuration, but its grants and credentials are set independently. Workspace administrators return to member and project maintenance without exposing another client's information.

```mermaid
flowchart TD
    A["Owner selects or creates workspace"] --> B["Configure departments, projects and client boundaries"]
    B --> C["Assign grants, owners, budgets and reviewers"]
    C --> D{"Member eligible for project and action?"}
    D -->|Yes| E["Collaborate, discuss and manage maintenance"]
    D -->|No| F["Request access or correct assignment"]
    F --> C
    E --> G{"Required production reviews complete?"}
    G -->|Yes| H["Publish through workflow lifecycle"]
    G -->|No| E
    H --> I["Review activity, access, cloning and offboarding"]
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [08.01 Departments](#feature-08-01) | Organize workflows by Sales, HR, Finance and IT. | High | M08-F01 |
| [08.02 Ownership](#feature-08-02) | Assign primary and backup owners with visible contact details. | High | M08-F01 |
| [08.03 Live collaboration](#feature-08-03) | Allow authorized members to work on the same draft together. | Medium | M08-F02 |
| [08.04 Approval hierarchy](#feature-08-04) | Require one or more reviewers before production publication. | High | M08-F01 |
| [08.05 Internal discussions](#feature-08-05) | Keep decisions and questions attached to the workflow. | Medium | M08-F02 |
| [08.06 Maintenance tasks](#feature-08-06) | Assign errors and configuration work to specific teammates. | Medium | M08-F02 |
| [08.07 Client separation](#feature-08-07) | Give every client an isolated workspace and permission boundary. | High | M08-F01 |
| [08.08 Department budgets](#feature-08-08) | Set independent automation and model spending limits. | High | M08-F01 |
| [08.09 Workspace cloning](#feature-08-09) | Copy approved configuration and templates without copying secrets. | High | M08-F03 |
| [08.10 Offboarding](#feature-08-10) | Transfer ownership and reconnect personal accounts before removal. | High | M08-F03 |
| [08.11 Access reviews](#feature-08-11) | Review stale memberships, permissions and unused connections. | Medium | M08-F03 |
| [08.12 Activity reports](#feature-08-12) | Summarize workflow creation, maintenance and ownership changes. | Medium | M08-F02 |

## Individual feature flows

Each feature has a dedicated specification and decision flow. The identifiers preserve the product strategy inventory and connect to the grouped parent journeys above.

<a id="feature-08-01"></a>

### Feature 08.01 — Departments

**Purpose.** Organize workflows by Sales, HR, Finance and IT.

**Actor and entry.** Workspace administrator opens Settings > Departments then selects Create department.

**Prerequisites.** Workspace exists, actor has department-management permission, and naming and membership policies are defined.

**User and system flow**

1. Enter department name and optionally assign responsible members or a permitted cost scope. The UI validates required values and displays existing names before submission.
2. Save the department. The backend creates a workspace-scoped organizational record and returns its ID for project or workflow classification.
3. Assign projects or workflows through the department detail or workflow settings. The service updates associations only after verifying authority over both resources.
4. Return to Workflows and filter by department. The list is scoped to membership and displays unassigned workflows separately where permitted.

```mermaid
flowchart TD
    A["Create department and select owner"] --> B["Validate name and workspace scope"]
    B --> C{"Department and associations allowed?"}
    C -->|Yes| D["Create department and classify permitted workflows"]
    C -->|No| E["Show duplicate or unauthorized assignment"]
    E --> F["Correct name or membership"]
```

**Edge cases and recovery**

- Duplicate department name within the same workspace: reject or offer the existing department, without creating a second identical classification.
- Workflow belongs to another workspace or restricted project: exclude it from selection and reject direct association attempts.
- Reorganizing a department with active workflow ownership: show affected assignments and preserve ownership/grants unless explicitly changed.

**Acceptance criteria.** An admin creates a department, associates two eligible workflows, and the authorized list filter returns those workflows while excluding other workspace data.

**Related parent journey.** M08-F01. Priority High.

<a id="feature-08-02"></a>

### Feature 08.02 — Ownership

**Purpose.** Assign primary and backup owners with visible contact details.

**Actor and entry.** Workspace admin or eligible project owner opens workflow detail > Ownership and selects Edit owners.

**Prerequisites.** The workflow is in scope and candidate owners have eligible active membership and the necessary responsibility permission.

**User and system flow**

1. Open Ownership and inspect primary owner, backup owner and contact visibility. The service returns current assignments and only permitted contact metadata.
2. Choose or replace a primary and backup owner using eligible member selectors. The UI explains the ownership responsibilities and prevents unsupported assignments.
3. Review and confirm the change. The backend rechecks membership and permission, updates owner references atomically and records previous and resulting assignments.
4. The workflow detail, maintenance routing and approved reporting views show the current responsibility contacts. Old ownership remains visible through authorized history.

```mermaid
flowchart TD
    A["Review current workflow owners"] --> B["Select eligible primary and backup"]
    B --> C{"Both owners satisfy current policy?"}
    C -->|Yes| D["Commit ownership and route responsibility"]
    C -->|No| E["Show invalid or missing assignee"]
    E --> F["Choose eligible owner and retry"]
```

**Edge cases and recovery**

- Selected owner is removed or downgraded before save: reject stale choice and reload eligible members.
- Primary and backup are the same user when policy requires separation: show conflict and require a second eligible member.
- No eligible backup remains: display owner assignment as incomplete and apply publication policy rather than silently claiming full coverage.

**Acceptance criteria.** Changing ownership displays eligible primary and backup contacts and produces an audit record, and an outsider cannot be assigned.

**Related parent journey.** M08-F01. Priority High.

<a id="feature-08-03"></a>

### Feature 08.03 — Live collaboration

**Purpose.** Allow authorized members to work on the same draft together.

**Actor and entry.** Authorized workflow editors open the same editable draft from the workflow library or an invitation link.

**Prerequisites.** Draft revision exists, both actors have edit permission and the supported collaboration transport is active.

**User and system flow**

1. Open the draft and inspect participant presence and current revision. The service authenticates the editor, joins the permitted collaboration session and returns the latest graph state.
2. Make a change on the canvas or inspector. The editor transmits a scoped operation against the expected revision and shows pending or acknowledged edit status.
3. Receive another editor's change and update the local view. The service orders or reconciles operations using the approved revision strategy, surfacing conflicting edits rather than silently overwriting.
4. Review resulting graph and save or reconnect. Accepted operations become the next draft state, while failed or lost operations remain explicitly unsaved until recovered.

```mermaid
flowchart TD
    A["Open shared draft and join session"] --> B["Submit revision-aware edit"]
    B --> C{"Operation authorized and consistent?"}
    C -->|Yes| D["Broadcast accepted graph state and acknowledge"]
    C -->|No| E["Show revision conflict or disconnected state"]
    E --> F["Reload and reconcile affected edit"]
```

**Edge cases and recovery**

- Two users change the same value: preserve the newest accepted revision, identify the conflict and provide merge/reapply guidance rather than silent last-write loss.
- Editor loses membership while connected: revoke session capability and reject later mutations, retaining unsaved local changes only if policy permits export.
- Network drops during edit: show disconnected/unsaved status and reconcile with authoritative revision at reconnect.

**Acceptance criteria.** Two eligible members see an acknowledged edit on the same draft, and conflicting or revoked edits cannot silently overwrite the authoritative revision.

**Related parent journey.** M08-F02. Priority Medium.

<a id="feature-08-04"></a>

### Feature 08.04 — Approval hierarchy

**Purpose.** Require one or more reviewers before production publication.

**Actor and entry.** Workspace admin configures a production approval rule, then workflow builder selects Request publication and reviewers open the review inbox.

**Prerequisites.** The workspace has a production environment, publication policy, eligible reviewer roles and a validated draft revision.

**User and system flow**

1. Open production policy and define who must review and in what order or threshold. The service validates that eligible reviewers and appropriate separation requirements exist.
2. Builder requests publication for a specific validated revision and includes context. The system pins the submitted revision and creates the required pending review assignments.
3. Reviewers inspect the revision/diff and approve or reject with a reason. Server checks current reviewer authority, stage prerequisite and whether the submission revision is still current.
4. When all required stages pass, the publication action becomes available to permitted actors. Rejection or draft edits close or invalidate the request and require a new review.

```mermaid
flowchart TD
    A["Configure and submit production review"] --> B["Collect decisions for pinned revision"]
    B --> C{"Required reviewers and stages approved?"}
    C -->|Yes| D["Enable production publication for submitted revision"]
    C -->|No| E["Keep publication blocked and display reviewer decision"]
    E --> F["Correct draft or re-submit review"]
```

**Edge cases and recovery**

- Builder modifies the draft during review: mark prior approval stale for the new revision and require a new request.
- Reviewer becomes unavailable or revokes membership: surface unavailable stage and permit only policy-authorized reassignment.
- Same reviewer attempts multiple stages or self-approval against rules: reject conflicting decision and keep approval stage pending.

**Acceptance criteria.** Production publication remains blocked until all prescribed reviews complete for the exact revision, and rejection or later changes prevent using stale approvals.

**Related parent journey.** M08-F01. Priority High.

<a id="feature-08-05"></a>

### Feature 08.05 — Internal discussions

**Purpose.** Keep decisions and questions attached to the workflow.

**Actor and entry.** Workflow member opens the editor's Discussion panel or adds a comment from a specific node.

**Prerequisites.** The user can view and comment on the workflow, and its current revision or node reference is identifiable.

**User and system flow**

1. Open the discussion panel and choose general workflow or node-specific context. The UI shows permitted existing threads and resolution state.
2. Write a question or decision comment, optionally mention an eligible member, and post. The system records author, workflow revision/node context and permitted mentions while sanitizing content.
3. Other eligible members receive scoped activity notifications, reply and thread discussion. The panel updates while preserving timestamps and author identity.
4. Mark the thread resolved when addressed, or reopen with a reason. Resolution stores who changed the status and keeps the decision history linked to the workflow.

```mermaid
flowchart TD
    A["Open contextual discussion"] --> B["Post comment and notify eligible participants"]
    B --> C{"Comment and mentions authorized?"}
    C -->|Yes| D["Record thread and update discussion panel"]
    C -->|No| E["Show invalid mention or permission denial"]
    E --> F["Edit comment or reload access"]
```

**Edge cases and recovery**

- Referenced node is deleted: retain comment history with an archived node label and prevent misleading navigation.
- Mention includes a user outside the workspace/project: omit or reject that mention and send no unauthorized notification.
- User loses view permission after posting: block new replies and keep historical attributed content available only to authorized users.

**Acceptance criteria.** A comment is linked to its workflow or node and eligible participants can reply and resolve it, while restricted users cannot read or receive the thread.

**Related parent journey.** M08-F02. Priority Medium.

<a id="feature-08-06"></a>

### Feature 08.06 — Maintenance tasks

**Purpose.** Assign errors and configuration work to specific teammates.

**Actor and entry.** Workflow owner or operator opens an execution issue, an unresolved configuration item or workspace Maintenance tasks > New task.

**Prerequisites.** The source workflow/error is in scope and the proposed assignee is an eligible active member.

**User and system flow**

1. Choose Create maintenance task from the issue or task list and describe required action, severity and optional due date. The UI references the relevant workflow, run or configuration item.
2. Select an eligible assignee or team and confirm. The system creates an assignment with source ID, responsible actor and visible status, and sends scoped notification.
3. Assignee opens My tasks, inspects the source and records progress or completes it with a resolution note. The system changes status and preserves change history.
4. Owner reviews completed resolution or reassigns an open task. Related workflow issue status is updated only when the defined resolution check passes.

```mermaid
flowchart TD
    A["Open issue and create task"] --> B["Select assignee and required action"]
    B --> C{"Assignee eligible and task details valid?"}
    C -->|Yes| D["Create open task and notify owner"]
    C -->|No| E["Show invalid assignee or missing details"]
    E --> F["Correct assignment or choose queue"]
```

**Edge cases and recovery**

- Assignee leaves workspace: mark assignment needing reassignment and route to an eligible owner rather than leaving invisible work.
- Duplicate task from the same issue/retry: surface an existing open task or use request identity to prevent duplicate assignment.
- Issue becomes inaccessible to assignee: keep task restricted and ask owner to reassign or grant permitted access.

**Acceptance criteria.** An authorized operator assigns a maintenance task from a workflow issue, and the eligible assignee can view, update and resolve it with the source association intact.

**Related parent journey.** M08-F02. Priority Medium.

<a id="feature-08-07"></a>

### Feature 08.07 — Client separation

**Purpose.** Give every client an isolated workspace and permission boundary.

**Actor and entry.** Agency or company administrator opens Workspace switcher > New workspace and chooses the client context.

**Prerequisites.** Organization has authority to create client workspaces and owner understands intended client members and permitted shared administration.

**User and system flow**

1. Create an isolated workspace for the client and assign its initial owner. The service generates separate workspace/project identifiers and default membership distinct from other clients.
2. Invite approved client team members and configure dedicated project/environment grants, connector references and budgets. The UI confirms the selected client context before saving.
3. Switch to the client workspace and verify visible workflows, resources and members. Every list, detail and mutation is scoped through effective memberships and the target workspace identifier.
4. Use permitted cross-workspace administration via explicit workspace selection and inspect isolation. A shared template can be installed through approved mechanisms rather than copying live client data.

```mermaid
flowchart TD
    A["Provision separate client workspace"] --> B["Configure distinct memberships and resources"]
    B --> C{"Actor authorized for target client context?"}
    C -->|Yes| D["Enter client's isolated workspace"]
    C -->|No| E["Deny access and keep current context"]
    E --> F["Request client-specific grant"]
```

**Edge cases and recovery**

- A stale link targets another client's workflow: return a denial or not-found response without revealing names or metadata.
- Inviting the same person to two clients: create independent membership/grant scopes and do not imply shared visibility.
- Switching workspaces while queries are cached: invalidate target-scoped views and verify the new active workspace before showing records.

**Acceptance criteria.** A member of client A cannot list or fetch client B's workflow, and separately authorized multi-client members see only the selected client's scoped resources.

**Related parent journey.** M08-F01. Priority High.

<a id="feature-08-08"></a>

### Feature 08.08 — Department budgets

**Purpose.** Set independent automation and model spending limits.

**Actor and entry.** Finance-authorized admin opens Settings > Departments > Spending limits and selects a department.

**Prerequisites.** The department has a defined billing/usage attribution method, currency, time window and permissions to set limits.

**User and system flow**

1. Inspect current automation and model usage by department, with timestamp and billing assumptions. The UI shows existing limits and remaining headroom.
2. Choose separate supported automation and model caps and their period. The backend validates units, currency and parent workspace policy without increasing global entitlement.
3. Save limits and preview effective combined budget. The runtime reserves or meters eligible operations against the correct department and rejects actions when the applicable cap is exhausted.
4. Review alerts and spending changes, and edit a cap only through authorized approval/policy. Usage and decisions remain visible in the department budget history.

```mermaid
flowchart TD
    A["Inspect department spending"] --> B["Define caps and validate parent policy"]
    B --> C{"Limits valid and within workspace policy?"}
    C -->|Yes| D["Apply independent metered budget"]
    C -->|No| E["Show invalid cap or authority error"]
    E --> F["Adjust limits or request approval"]
```

**Edge cases and recovery**

- Department attribution missing on a charge: apply explicit fallback policy and mark unattributed usage, rather than assigning it to an arbitrary department.
- Several runs concurrently consume remaining budget: reserve/check usage atomically and show denied or deferred operations consistently.
- Cap lowered beneath current spend: keep incurred usage, block subsequent governed operations and surface over-cap state.

**Acceptance criteria.** Departments have independently enforced caps, and spending in one department does not consume another's allocation unless an explicitly configured parent cap is also exhausted.

**Related parent journey.** M08-F01. Priority High.

<a id="feature-08-09"></a>

### Feature 08.09 — Workspace cloning

**Purpose.** Copy approved configuration and templates without copying secrets.

**Actor and entry.** Workspace owner opens Settings > Workspace clone and selects an approved destination context.

**Prerequisites.** Source and destination creation are authorized, and the clone policy defines allowed templates/configuration and prohibited data.

**User and system flow**

1. Select Clone workspace and inspect a preview of eligible template definitions, department settings and configuration. The system marks excluded credentials, secret values, memberships and live execution data.
2. Choose required components and a destination workspace name. The service validates references and produces a clone plan with remapping requirements and sanitized manifests.
3. Confirm clone. The backend creates the new workspace and independent IDs, copies only allowed components, and records per-item state and the request key.
4. Open the new workspace setup checklist and configure new membership/credentials. Existing definitions remain drafts until target bindings and tests are complete.

```mermaid
flowchart TD
    A["Open clone and preview eligible items"] --> B["Build sanitized destination plan"]
    B --> C{"Approved configuration only and destination authorized?"}
    C -->|Yes| D["Create isolated clone with new references"]
    C -->|No| E["Show blocked or unresolved item"]
    E --> F["Remove unsupported item or obtain approval"]
```

**Edge cases and recovery**

- Source workflow embeds a secret or customer payload: redact or exclude the component and explain why the clone plan is blocked.
- Copy interrupted after workspace creation: preserve clone progress and retry missing components idempotently, keeping incomplete state visible.
- Source changes while plan is being copied: pin source revisions for the accepted plan, or ask owner to refresh the plan before new submission.

**Acceptance criteria.** A cloned workspace contains approved configurations/templates with fresh identifiers and no copied credential secret, client run history or implicit membership.

**Related parent journey.** M08-F03. Priority High.

<a id="feature-08-10"></a>

### Feature 08.10 — Offboarding

**Purpose.** Transfer ownership and reconnect personal accounts before removal.

**Actor and entry.** Workspace administrator opens Members > Member detail > Offboard for an employee or client member.

**Prerequisites.** Revocation is authorized, and workflows, active grants, connections and open task ownership can be inspected within scope.

**User and system flow**

1. Open offboarding preview and inspect workflow owners, backup owners, open maintenance tasks and personally authorized connections. The service calculates impact against current assignments.
2. Transfer owned resources to eligible replacement owners/assignees. The UI flags connections requiring provider reconnect by the new owner and workflows without an eligible replacement.
3. Have authorized replacements reconnect required accounts and review affected workflow readiness. Record unresolved operational risk if policy permits immediate access removal.
4. Confirm offboard. The backend revokes memberships and connection grants, invalidates active collaboration permissions, and records transferred and unresolved items in the offboarding audit.

```mermaid
flowchart TD
    A["Open offboarding impact preview"] --> B["Transfer ownership and reconnect dependencies"]
    B --> C{"Required continuity actions complete or approved?"}
    C -->|Yes| D["Revoke member and audit transfer"]
    C -->|No| E["Keep visible blockers or escalate removal decision"]
    E --> F["Assign replacements or resolve dependent accounts"]
```

**Edge cases and recovery**

- Member is last eligible workspace owner: block removal and require authorized ownership transition first.
- Personal provider account cannot be transferred: mark connection unavailable and guide designated replacement through new consent.
- Immediate security revocation required before reconnect: revoke access promptly under authorized policy and surface impacted workflows for recovery rather than delaying unauthorized access.

**Acceptance criteria.** After authorized offboarding, the former member is denied access, workflow ownership is transferred where required, and any unresolved connection impact is explicit.

**Related parent journey.** M08-F03. Priority High.

<a id="feature-08-11"></a>

### Feature 08.11 — Access reviews

**Purpose.** Review stale memberships, permissions and unused connections.

**Actor and entry.** Authorized workspace administrator opens Settings > Access reviews to start a scoped review of members and connection permissions.

**Prerequisites.** Current memberships, grants, usage observations and retention policy are available.

**User and system flow**

1. Choose the review scope, inactivity threshold and period, then generate the review list. The service identifies stale memberships, elevated permissions and unused connection grants using observable evidence.
2. Inspect each candidate's role, last relevant use and resource ownership. The UI shows recommendations as review items with reason and time window rather than automatic revocations.
3. Choose Retain, Adjust or Revoke and provide any required rationale. Backend rechecks administrative authority, dependency impact and the current resource revision before applying the change.
4. Finish the review and export an authorized decision summary. Each action is audited and unresolved items remain pending with an owner.

```mermaid
flowchart TD
    A["Start access review"] --> B["Inspect candidates with usage evidence"]
    B --> C{"Current permission change safe and authorized?"}
    C -->|Yes| D["Apply reviewed decision and audit it"]
    C -->|No| E["Keep item pending with conflict reason"]
    E --> F["Refresh dependency check or select retention"]
```

**Edge cases and recovery**

- No usage history because observations are unavailable: label unknown usage and require manual review rather than treating unknown as inactivity.
- Permission changed while review was open: flag stale candidate, refresh effective grants, and ask for updated decision.
- Revoking an owner or critical connection grant risks orphaning an active workflow: display dependency blockers and require an approved transition.

**Acceptance criteria.** A generated review lists evidence-backed stale candidates and each retained, adjusted or revoked decision has an attributable audit entry.

**Related parent journey.** M08-F03. Priority Medium.

<a id="feature-08-12"></a>

### Feature 08.12 — Activity reports

**Purpose.** Summarize workflow creation, maintenance and ownership changes.

**Actor and entry.** Workspace manager opens Workspace > Analytics or Settings > Activity reports, then selects a period and report audience.

**Prerequisites.** Workflow creation, task events and ownership changes are captured as attributable audit/activity events and reader has reporting scope.

**User and system flow**

1. Select period, department and permitted project filters. The system queries scoped activity events for creation, maintenance tasks and ownership changes.
2. Review summary counts and event timeline. The UI allows drilling into authorized workflow or task references and shows reporting freshness and any incomplete coverage.
3. Change filters or select a grouping by team, member or activity category. The service recomputes from the same event definitions and avoids exposing hidden workspace data.
4. Export or schedule a permitted report where supported. The service revalidates report audience scope and records generation/export events.

```mermaid
flowchart TD
    A["Open activity reporting filters"] --> B["Aggregate authorized workflow and maintenance events"]
    B --> C{"Requested scope and event coverage valid?"}
    C -->|Yes| D["Show summary, timeline and scoped drill-down"]
    C -->|No| E["Show missing coverage or unauthorized filter"]
    E --> F["Adjust filters or request permitted access"]
```

**Edge cases and recovery**

- Deleted workflow referenced by an old event: preserve its allowed historic identifier/label and show unavailable live detail.
- User has no access to a requested department: exclude inaccessible records and explain scope without leaking restricted labels.
- Activity capture started mid-period: qualify counts with coverage dates rather than presenting a misleading full-period comparison.

**Acceptance criteria.** A report for a selected period correctly summarizes creation, maintenance and ownership events and its filters and drill-downs cannot expose another tenant's records.

**Related parent journey.** M08-F02. Priority Medium.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M08-F01 — Set up departments and ownership

![Functional flow diagram and primary screen wireframe for Set up departments and ownership](../assets/m08-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Settings | Create/select workspace, invite teammates. | Verify organization authority; create expiring invitations and scoped membership. |
| 2. Departments | Assign members, budget and project boundaries. | Validate role and department policy with explicit grants. |
| 3. Ownership | Set primary/backup and approval hierarchy. | Check active owners and reviewer authority; record policy. |
| 4. Budget | Review limits and client isolation. | Apply limits for new actions; enforce workspace-scoped resource access. |

### Error and alternate path

- **Condition:** Invalid invitation or transfer leaves no owner.
- **Recovery:** Keep pending invitation or reject transfer until replacement nominated.

**Acceptance check.** Two client workspaces have isolated project and connection grants.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/organizations | List organizations |
| POST /v1/organizations | Create organization |
| PATCH /v1/organizations/{id} | Update organization |
| GET /v1/workspaces | List workspaces |
| POST /v1/workspaces | Create workspace |
| PATCH /v1/workspaces/{id} | Update workspace |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |
| GET /v1/workspaces/{workspace_id}/memberships | List memberships |
| GET /v1/workspaces/{workspace_id}/departments | List departments |
| POST /v1/workspaces/{workspace_id}/departments | Create department |
| PATCH /v1/workspaces/{workspace_id}/departments/{id} | Update department |
| GET /v1/workspaces/{workspace_id}/projects | List projects |
| POST /v1/workspaces/{workspace_id}/projects | Create project |
| PATCH /v1/workspaces/{workspace_id}/projects/{id} | Update project |

**Related target entities:** organizations, workspaces, memberships, departments, projects, roles, policies.

**Feature groups covered** — 08.01, 08.02, 08.04, 08.07, 08.08.

## Flow M08-F02 — Collaborate and maintain work

![Functional flow diagram and primary screen wireframe for Collaborate and maintain work](../assets/m08-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Team workspace | Open project and inspect collaborators. | Show authorized members, presence and task activity. |
| 2. Discussion | Create node discussion and maintenance task. | Store linked discussion, task and eligible assignee. |
| 3. Maintenance | Reassign or complete task. | Record status, decision history and notify assignee. |
| 4. Activity | Filter team/department report. | Aggregate scoped audit activity and export permitted rows. |

### Error and alternate path

- **Condition:** Assigned member loses access.
- **Recovery:** Revoke immediate access and surface task for reassignment.

**Acceptance check.** Role changes block future work while comments and task history remain.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/workflow-comments | List workflow comments |
| POST /v1/workspaces/{workspace_id}/workflow-comments | Create workflow comment |
| PATCH /v1/workspaces/{workspace_id}/workflow-comments/{id} | Update workflow comment |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| GET /v1/workspaces/{workspace_id}/audit-log | List audit log |

**Related target entities:** workflow_comments, workflows, audit_log.

**Interface details still to define.**

- approval-tasks has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 08.03, 08.05, 08.06, 08.12.

## Flow M08-F03 — Clone, access review and offboard

![Functional flow diagram and primary screen wireframe for Clone, access review and offboard](../assets/m08-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Clone wizard | Select allowed configuration/templates to clone. | Generate new scoped IDs, exclude live secrets, sessions and deployments. |
| 2. Access review | Review inherited roles, direct grants and dormant users. | Calculate effective permission and ownership evidence. |
| 3. Offboarding | Transfer responsibility, revoke member/grants/sessions as required. | Apply ownership and revocation changes with audit decision. |
| 4. Access review | Verify clone or access results. | Check tenant isolation and show incomplete setup. |

### Error and alternate path

- **Condition:** No valid replacement owner or target scope missing.
- **Recovery:** Block affected change, retain previous ownership, resolve and retry.

**Acceptance check.** Offboarded user cannot access former workspace and every active flow has an owner.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces | List workspaces |
| POST /v1/workspaces | Create workspace |
| PATCH /v1/workspaces/{id} | Update workspace |
| GET /v1/workspaces/{workspace_id}/memberships | List memberships |
| DELETE /v1/workspaces/{workspace_id}/memberships/{id} | Revoke membership |
| GET /v1/workspaces/{workspace_id}/roles | List roles |
| POST /v1/workspaces/{workspace_id}/roles | Create role |
| PATCH /v1/workspaces/{workspace_id}/roles/{id} | Update role |
| GET /v1/workspaces/{workspace_id}/project-members | List project members |
| POST /v1/workspaces/{workspace_id}/project-members | Create project member |
| DELETE /v1/workspaces/{workspace_id}/project-members/{id} | Remove project member |
| GET /v1/workspaces/{workspace_id}/audit-log | List audit log |

**Related target entities:** workspaces, memberships, roles, project_members, audit_log.

**Interface details still to define.**

- connection-grants has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 08.09, 08.10, 08.11.

## Rules, state and acceptance

- Server verifies membership and scoped grants for each object. Workspace IDs are trusted from authorization context. Record identity and permission changes.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M08-F01 — Two client workspaces have isolated project and connection grants.
- [ ] M08-F02 — Role changes block future work while comments and task history remain.
- [ ] M08-F03 — Offboarded user cannot access former workspace and every active flow has an owner.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 11](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 01 Identity & sessions, 02 Organizations & access, 03 Projects & governance, 04 Workflow authoring, 05 Reviews & deployment, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
