# Shared application and platform flows

These flows define the common identity, workspace, project, billing, deployment and operational behavior used by every product module. The target behavior references the draft v1 contract. The current starter supports only local sessions, personal drafts, version publication and sample run snapshots.

## Shared conventions

| Area | Rule |
| --- | --- |
| Session | Resolve verified identity and workspace membership at every request. Use secure, expiring sessions and scoped API keys; clear cached tenant data on context change. |
| Application navigation | Use active workspace and project to scope all product areas. List, detail, create/edit, review, and resulting-state screens retain the selected context. |
| Data boundary | Workspace-scoped rows use the composite workspace/resource identity defined by the ERD. Use PostgreSQL for state, Temporal for orchestration, object storage for files, Redis for recoverable cache. |
| Mutation | Check permission and object state; apply revision or idempotency protection; commit durable state before dispatching side effects. |
| Interface states | Show loading, empty, error, blocked, unauthorized, waiting, completed and stale states. Preserve inputs on recoverable validation failure. |
| Live events | Show progress from persisted event IDs. On reconnect reload current state and missed events; do not infer a final state solely from transient notification. |
| Sensitive data | Use connection references, redact payloads, filter AI input, and scope downloads. |
| External effects | Record logical operation identity, provider receipt and attempts. Reconcile uncertain writes before replay. |

## Shared user roles

An organization may define custom roles through the proposed roles API. The table below describes the default role behavior the product should support. Exact scope assignments require review.

| Role | Expected authority |
| --- | --- |
| Visitor | Read public product information, register or start managed sign-in. |
| Workspace owner | Manage membership, workspace settings, plan, responsible ownership and project policies. |
| Project member / builder | Edit granted drafts and run approved test workloads; use only granted connections. |
| Connection manager | Authorize, rotate, test or revoke scoped connections; review usage grants. |
| Reviewer / approver | Review immutable revisions or assigned tasks, vote according to policy. |
| Operator / support | Read permitted runs and incidents, perform authorized recovery, cancel or escalate. |
| Business viewer / manager | Read approved Business Mode, metrics and assigned tasks. |
| Agency client / embedded user | Use explicitly scoped own client workspace and host-app permissions. |
| Platform administrator | Operate service-level health and reviewed tenant controls with audited privileged access. |

## Flow P-F01 — Discover fnF, register and recover access


```mermaid
flowchart TD
    A["Public landing"] --> B{"Register or sign in?"}
    B -->|Register| C["Create account and complete required verification"]
    B -->|Sign in| D["Enter credentials or approved identity provider"]
    C --> D
    D --> E{"Identity and challenge valid?"}
    E -->|Yes| F["Create session and route to workspace"]
    E -->|No| G["Show safe error or recovery action"]
    G --> D
```

![Functional flow and screen wireframe](./assets/p-f01.png)

### Screen-by-screen flow

| Screen / step | User action | System response / state |
| --- | --- | --- |
| 1. Public landing | Review workflow platform, plans and sign-up link. | Load public product metadata and open register/sign-in; never disclose private workspace records. |
| 2. Registration | Enter required identity details, password or approved managed identity option. | Validate input and rate policy, establish account; send verification challenge if provider requires. |
| 3. Verification/sign-in | Complete verification or sign in with enabled SSO and factor. | Verify external identity/challenge and create secure session; route zero-membership user to onboarding. |
| 4. Account recovery | Request password reset or inspect/revoke sessions after login. | Use verified challenge flow with non-enumerating response, rotate or revoke session as appropriate and show confirmation. |

### Error and recovery

- **Condition:** Invalid/expired challenge, bad credentials or provider unavailable.
- **Recovery:** Explain allowed retry, preserve safe form context, issue a fresh challenge and throttle per policy.

**Acceptance check.** Verified member can sign in, recover access and revoke a device/session; another identity cannot use the challenge.

### API and data handoff

| Proposed operation | Purpose |
| --- | --- |
| POST /v1/auth/sso | Begin single sign-on |
| GET /v1/sessions | List sessions |
| DELETE /v1/sessions/{id} | Revoke session |
| GET /v1/me | Read account settings |
| GET /v1/factors | List factors |
| POST /v1/factors | Create factor |
| DELETE /v1/factors/{id} | Remove factor |
| GET /v1/devices | List devices |
| POST /v1/devices | Create device |
| DELETE /v1/devices/{id} | Remove device |

**Related target entities:** sessions, devices.

## Flow P-F02 — Create organization, workspace and initial project


```mermaid
flowchart TD
    A["New verified account"] --> B["Enter organization and workspace details"]
    B --> C["Create owner membership and default project"]
    C --> D{"Setup persisted successfully?"}
    D -->|Yes| E["Invite permitted teammates or skip"]
    D -->|No| F["Show missing setup state and retry safely"]
    F --> B
    E --> G["Open home and choose first workflow"]
```

![Functional flow and screen wireframe](./assets/p-f02.png)

### Screen-by-screen flow

| Screen / step | User action | System response / state |
| --- | --- | --- |
| 1. Onboarding | Choose personal or team workspace and enter business details. | Create organization/workspace and first owner membership atomically; require verified account and unique identifiers. |
| 2. Project setup | Name project, choose timezone and initial test environment. | Create project and default safe environment/policies; set responsible owner and project membership. |
| 3. Invite | Invite teammates with intended role or skip. | Issue scoped invitation with expiry and grant only after acceptance by verified intended identity. |
| 4. Home | Choose first workflow from blank, template, AI or import. | Direct user to selected module with active workspace/project context and checklist. |

### Error and recovery

- **Condition:** Duplicate name, invitation expired or partial setup failure.
- **Recovery:** Keep onboarding state recoverable; retry using same request key and display missing setup items.

**Acceptance check.** New account establishes a scoped workspace with owner and project; another account receives no access until invitation accepted.

### API and data handoff

| Proposed operation | Purpose |
| --- | --- |
| GET /v1/organizations | List organizations |
| POST /v1/organizations | Create organization |
| PATCH /v1/organizations/{id} | Update organization |
| GET /v1/workspaces | List workspaces |
| POST /v1/workspaces | Create workspace |
| PATCH /v1/workspaces/{id} | Update workspace |
| GET /v1/workspaces/{workspace_id}/memberships | List memberships |
| GET /v1/workspaces/{workspace_id}/projects | List projects |
| POST /v1/workspaces/{workspace_id}/projects | Create project |
| PATCH /v1/workspaces/{workspace_id}/projects/{id} | Update project |
| GET /v1/workspaces/{workspace_id}/environments | List environments |
| POST /v1/workspaces/{workspace_id}/environments | Create environment |
| PATCH /v1/workspaces/{workspace_id}/environments/{id} | Update environment |
| GET /v1/workspaces/{workspace_id}/invitations | List invitations |
| POST /v1/workspaces/{workspace_id}/invitations | Create invitation |

**Related target entities:** organizations, workspaces, memberships, projects, environments, invitations.

## Flow P-F03 — Switch workspace, projects, members and policy


```mermaid
flowchart TD
    A["Select workspace or project"] --> B["Verify membership and effective roles"]
    B --> C{"Resource scope granted?"}
    C -->|No| D["Deny access and retain last permitted context"]
    C -->|Yes| E["Load project, members and policy"]
    E --> F["Owner invites, changes scope or revokes"]
    F --> G{"Ownership and grant change valid?"}
    G -->|No| H["Show affected owner or dependency"]
    H --> F
    G -->|Yes| I["Record membership and enforce updated grants"]
```

![Functional flow and screen wireframe](./assets/p-f03.png)

### Screen-by-screen flow

| Screen / step | User action | System response / state |
| --- | --- | --- |
| 1. Workspace home | Switch active workspace or project. | Validate membership for selected context; reload filters/cache and remove prior tenant data from view. |
| 2. Members | Invite user or edit role, project membership and approval grant. | Check actor can grant intended role, record invitation or direct allowed role change with audit. |
| 3. Project settings | Create test/production environment, folder and project policy. | Apply workspace/project rules, environment isolation and safe connection/trigger constraints. |
| 4. Access review | Transfer responsibility and revoke member or key. | Recheck active owner and dependencies; revoke future API and worker access and update audit. |

### Error and recovery

- **Condition:** Attempted access crosses workspace or role cannot grant requested permission.
- **Recovery:** Deny resource/action, preserve current permitted context and show appropriate request-access path.

**Acceptance check.** Switching workspaces never exposes cached prior tenant data; revocation blocks future scoped queries/actions.

### API and data handoff

| Proposed operation | Purpose |
| --- | --- |
| GET /v1/workspaces | List workspaces |
| POST /v1/workspaces | Create workspace |
| PATCH /v1/workspaces/{id} | Update workspace |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |
| GET /v1/workspaces/{workspace_id}/memberships | List memberships |
| DELETE /v1/workspaces/{workspace_id}/memberships/{id} | Revoke membership |
| GET /v1/workspaces/{workspace_id}/roles | List roles |
| POST /v1/workspaces/{workspace_id}/roles | Create role |
| PATCH /v1/workspaces/{workspace_id}/roles/{id} | Update role |
| GET /v1/workspaces/{workspace_id}/member-roles | List member roles |
| POST /v1/workspaces/{workspace_id}/member-roles | Create member role |
| DELETE /v1/workspaces/{workspace_id}/member-roles/{id} | Remove member role |
| GET /v1/workspaces/{workspace_id}/project-members | List project members |
| POST /v1/workspaces/{workspace_id}/project-members | Create project member |
| DELETE /v1/workspaces/{workspace_id}/project-members/{id} | Remove project member |
| GET /v1/workspaces/{workspace_id}/projects | List projects |
| POST /v1/workspaces/{workspace_id}/projects | Create project |

**Related target entities:** workspaces, memberships, roles, member_roles, project_members, projects, environments, policies.

## Flow P-F04 — Create, review, publish and deploy workflow


```mermaid
flowchart TD
    A["Open or create editable draft"] --> B["Save graph revision and resolve dependencies"]
    B --> C["Run validation, fixtures and approval gate"]
    C --> D{"Revision meets release policy?"}
    D -->|No| E["Show failing test or missing decision"]
    E --> B
    D -->|Yes| F["Publish immutable version and dependency pins"]
    F --> G["Choose authorized environment and activation"]
    G --> H{"Target setup valid?"}
    H -->|Yes| I["Activate version and trigger"]
    H -->|No| J["Keep prior deployment and fix target setup"]
    J --> G
```

![Functional flow and screen wireframe](./assets/p-f04.png)

### Screen-by-screen flow

| Screen / step | User action | System response / state |
| --- | --- | --- |
| 1. Workflows | Create draft or open existing flow and edit against revision. | Check project grant and optimistic revision; validate schema/ports and dependency bindings. |
| 2. Testing/review | Run required fixture cases and request review. | Persist tests by checksum and route review to eligible person; invalid or changed graph invalidates gate. |
| 3. Publish | Select approved revision to publish. | Create immutable workflow version and checksum, record dependencies and publish actor. |
| 4. Deployments | Promote to environment and activate or rollback authorized deployment. | Validate target connections, policy, quotas and trigger configuration; record version/environment mapping and preserve old version. |

### Error and recovery

- **Condition:** Tests fail, required reviewer missing, or production connection unauthorized.
- **Recovery:** Keep draft or prior deployment unchanged and show exact blocker; retest new revision after fix.

**Acceptance check.** One published version remains immutable while a later draft is edited; production uses explicitly approved/pinned version.

### API and data handoff

| Proposed operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/publish | Publish a revision |
| GET /v1/workspaces/{workspace_id}/versions | List versions |
| GET /v1/workspaces/{workspace_id}/reviews | List reviews |
| POST /v1/workspaces/{workspace_id}/reviews | Create review |
| GET /v1/workspaces/{workspace_id}/deployments | List deployments |
| POST /v1/workspaces/{workspace_id}/deployments | Create deployment |
| PATCH /v1/workspaces/{workspace_id}/deployments/{id} | Update deployment |
| GET /v1/workspaces/{workspace_id}/promotions | List promotions |
| POST /v1/workspaces/{workspace_id}/promotions | Create promotion |
| GET /v1/workspaces/{workspace_id}/version-dependencies | List version dependencies |

**Related target entities:** workflows, reviews, deployments, promotions, version_dependencies, workflow_versions.

## Flow P-F05 — Configure triggers and event intake


```mermaid
flowchart TD
    A["Choose trigger type on deployment"] --> B["Configure signature, schedule, form or provider"]
    B --> C["Send test event and inspect normalized payload"]
    C --> D{"Event validation and fixture pass?"}
    D -->|No| E["Correct trigger options or mapping"]
    E --> B
    D -->|Yes| F["Activate permitted production trigger"]
    F --> G["Receive authorized event"]
    G --> H{"Unique valid event and active version?"}
    H -->|Yes| I["Commit accepted event and queue run"]
    H -->|No| J["Reject or return existing receipt"]
```

![Functional flow and screen wireframe](./assets/p-f05.png)

### Screen-by-screen flow

| Screen / step | User action | System response / state |
| --- | --- | --- |
| 1. Trigger setup | Choose manual, webhook, recurrence, form or approved provider event. | Validate selected deployment/environment and trigger configuration. |
| 2. Test event | Copy test URL or preview form; send synthetic test/choose schedule occurrence. | Authenticate or validate signature/form, normalize payload, deduplicate test data and invoke simulation path where supported. |
| 3. Activation | Set production signature policy, timezone, response, enabled switch. | Create versioned trigger and provider subscription/schedule as applicable; confirm grant and limits. |
| 4. Event timeline | Receive external form/webhook/schedule and inspect accepted receipt. | Verify event identity and dedupe, commit accepted event/run plus outbox; return receipt and persist dispatch state. |

### Error and recovery

- **Condition:** Invalid signature, malformed payload, duplicate event, DST ambiguity or inactive trigger.
- **Recovery:** Reject unauthorized/invalid input, return same receipt for duplicate, explain missed or ambiguous schedule using configured timezone policy.

**Acceptance check.** A signed lead callback and its replay create one run; disabled trigger prevents future starts.

### API and data handoff

| Proposed operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/triggers | List triggers |
| POST /v1/workspaces/{workspace_id}/triggers | Create trigger |
| PATCH /v1/workspaces/{workspace_id}/triggers/{id} | Update trigger |
| GET /v1/workspaces/{workspace_id}/webhooks | List webhooks |
| POST /v1/workspaces/{workspace_id}/webhooks | Create webhook |
| PATCH /v1/workspaces/{workspace_id}/webhooks/{id} | Update webhook |
| GET /v1/workspaces/{workspace_id}/schedules | List schedules |
| POST /v1/workspaces/{workspace_id}/schedules | Create schedule |
| PATCH /v1/workspaces/{workspace_id}/schedules/{id} | Update schedule |
| GET /v1/forms/{slug} | Read a public form |
| POST /v1/workspaces/{workspace_id}/forms | Create form |
| PATCH /v1/workspaces/{workspace_id}/forms/{id} | Update form |
| GET /v1/workspaces/{workspace_id}/provider-subscriptions | List provider subscriptions |
| POST /v1/workspaces/{workspace_id}/provider-subscriptions | Create provider subscription |
| GET /v1/workspaces/{workspace_id}/inbound-events | List inbound events |
| GET /v1/workspaces/{workspace_id}/form-submissions | List form submissions |
| GET /v1/workspaces/{workspace_id}/runs | List runs |

**Related target entities:** triggers, webhooks, schedules, forms, provider_subscriptions, inbound_events, form_submissions, runs.

## Flow P-F06 — Manage files and project data


```mermaid
flowchart TD
    A["Open files or tables"] --> B["Choose authorized file or create schema"]
    B --> C["Preview parsed rows and map fields"]
    C --> D{"File and row validation pass?"}
    D -->|No| E["Quarantine invalid rows and show correction"]
    E --> C
    D -->|Yes| F["Import eligible rows using batch ID"]
    F --> G["Inspect counts and source/output references"]
    G --> H["Select data in approved workflow"]
```

![Functional flow and screen wireframe](./assets/p-f06.png)

### Screen-by-screen flow

| Screen / step | User action | System response / state |
| --- | --- | --- |
| 1. Project files | Upload authorized project file or choose existing scoped file. | Validate type, size, checksum and policy; use object storage reference and permitted download URL. |
| 2. Data tables | Create schema or preview CSV/Excel import. | Validate columns/types/required keys, show sample rows and proposed mapping before import. |
| 3. Import review | Confirm dataset and map fields, select duplicate/invalid row policy. | Create idempotent import batch, validate records and isolate rejects without losing accepted rows. |
| 4. Table detail | Review results or select file/table as workflow input. | Persist accepted rows, provenance and file references; enforce read/write grant and audit data changes. |

### Error and recovery

- **Condition:** Invalid file, missing required column or duplicate/conflicting row.
- **Recovery:** Show row-level issue and allow corrected retry using import ID; retain source and other accepted rows.

**Acceptance check.** A CSV with invalid records imports eligible rows once and reports rejected data, with workspace-local file access.

### API and data handoff

| Proposed operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/files | List files |
| POST /v1/workspaces/{workspace_id}/files/uploads | Reserve an upload |
| GET /v1/workspaces/{workspace_id}/data-tables | List data tables |
| POST /v1/workspaces/{workspace_id}/data-tables | Create data table |
| PATCH /v1/workspaces/{workspace_id}/data-tables/{id} | Update data table |
| GET /v1/workspaces/{workspace_id}/data-columns | List data columns |
| POST /v1/workspaces/{workspace_id}/data-columns | Create data column |
| PATCH /v1/workspaces/{workspace_id}/data-columns/{id} | Update data column |
| GET /v1/workspaces/{workspace_id}/data-rows | List data rows |
| POST /v1/workspaces/{workspace_id}/data-rows | Create data row |
| PATCH /v1/workspaces/{workspace_id}/data-rows/{id} | Update data row |
| GET /v1/workspaces/{workspace_id}/imports | List imports |
| POST /v1/workspaces/{workspace_id}/imports | Import table rows |
| GET /v1/workspaces/{workspace_id}/step-files | List step files |

**Related target entities:** files, data_tables, data_columns, data_rows, imports, step_files.

## Flow P-F07 — Manage subscription, usage and payments


```mermaid
flowchart TD
    A["Open subscription settings"] --> B["Compare plans, pricing and limits"]
    B --> C["Confirm authorized checkout or plan change"]
    C --> D{"Verified payment or entitlement event?"}
    D -->|No| E["Keep pending and reconcile provider event"]
    E --> D
    D -->|Yes| F["Activate entitlement and record invoice"]
    F --> G["Check usage quotas and reconcile ledger"]
    G --> H["Display statement, plan status and next actions"]
```

![Functional flow and screen wireframe](./assets/p-f07.png)

### Screen-by-screen flow

| Screen / step | User action | System response / state |
| --- | --- | --- |
| 1. Plans | Review tiers, included runs/AI/workspaces, currency and billing period. | Load active price plan configuration and show measured/estimated usage and effective limits. |
| 2. Checkout | Choose authorized plan and confirm sandbox/payment flow. | Create idempotent checkout request; never mark payment complete based on redirect alone. |
| 3. Subscription | Inspect confirmed payment/plan change, cancel or adjust authorized plan. | Verify signed payment event and reconcile provider reference; update entitlement effective state and preserve invoice price snapshot. |
| 4. Usage | Monitor quotas, invoice lines and charges; view report. | Aggregate deduplicated usage, distinguish attempts/model charges and link billing evidence; apply plan gating at new actions. |

### Error and recovery

- **Condition:** Payment uncertain, repeated callback, unknown price or incomplete reconciliation.
- **Recovery:** Keep pending; verify provider event/payment status; never duplicate invoice or charge on retry.

**Acceptance check.** Sandbox checkout changes entitlement only after confirmed provider event, with logical usage reconciliation and billing audit trail.

### API and data handoff

| Proposed operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/plans | List plans |
| GET /v1/workspaces/{workspace_id}/subscriptions | List subscriptions |
| POST /v1/workspaces/{workspace_id}/subscriptions | Create subscription |
| POST /v1/workspaces/{workspace_id}/subscriptions/{id}/cancel | Cancel at renewal |
| GET /v1/workspaces/{workspace_id}/invoices | List invoices |
| GET /v1/workspaces/{workspace_id}/invoice-lines | List invoice lines |
| GET /v1/workspaces/{workspace_id}/payments | List payments |
| GET /v1/workspaces/{workspace_id}/billing-events | List billing events |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |
| GET /v1/workspaces/{workspace_id}/budgets | List budgets |
| POST /v1/workspaces/{workspace_id}/budgets | Create budget |
| PATCH /v1/workspaces/{workspace_id}/budgets/{id} | Update budget |

**Related target entities:** plans, subscriptions, invoices, invoice_lines, payments, billing_events, usage_ledger, budgets.

## Flow P-F08 — Manage user settings, API keys and audit


```mermaid
flowchart TD
    A["Open profile, security or API access"] --> B["Select scoped profile, session or key action"]
    B --> C{"Action authorized and requested scope allowed?"}
    C -->|No| D["Deny operation and show permission reason"]
    C -->|Yes| E["Verify required identity challenge"]
    E --> F["Apply settings, create scoped key or revoke access"]
    F --> G["Record decision and show effective status"]
    G --> H["Inspect authorized audit events"]
```

![Functional flow and screen wireframe](./assets/p-f08.png)

### Screen-by-screen flow

| Screen / step | User action | System response / state |
| --- | --- | --- |
| 1. Profile | Update display settings, timezone and allowed identity information. | Validate fields and identity provider requirements; preserve account ID and audit sensitive changes. |
| 2. Security | Review sessions, device list and MFA configuration if enabled. | List only own/account-authorized sessions, verify challenge for sensitive action, revoke selected credential/session. |
| 3. API access | Create scoped key for approved workspace/project operation and expiry. | Check role, show secret once, store only protected digest/reference, associate literal permission scope. |
| 4. Audit | Filter permitted audit events and export redacted evidence. | Query immutable event history with actor, resource, time and outcome; enforce retention and export grant. |

### Error and recovery

- **Condition:** Key invalid/revoked or requested scope beyond member grant.
- **Recovery:** Deny creation/use and identify grant or expiry issue; issue replacement only through authorized flow.

**Acceptance check.** A revoked API key fails subsequent request, while scoped key cannot access unrelated workspace.

### API and data handoff

| Proposed operation | Purpose |
| --- | --- |
| GET /v1/me | Read account settings |
| GET /v1/sessions | List sessions |
| DELETE /v1/sessions/{id} | Revoke session |
| GET /v1/devices | List devices |
| POST /v1/devices | Create device |
| DELETE /v1/devices/{id} | Remove device |
| GET /v1/workspaces/{workspace_id}/api-keys | List api keys |
| POST /v1/workspaces/{workspace_id}/api-keys | Create api key |
| DELETE /v1/workspaces/{workspace_id}/api-keys/{id} | Revoke api key |
| GET /v1/workspaces/{workspace_id}/policies | List policies |
| POST /v1/workspaces/{workspace_id}/policies | Create policy |
| PATCH /v1/workspaces/{workspace_id}/policies/{id} | Update policy |
| GET /v1/workspaces/{workspace_id}/audit-log | List audit log |

**Related target entities:** sessions, devices, api_keys, policies, audit_log.

## Flow P-F09 — Operate administration and private beta controls


```mermaid
flowchart TD
    A["Open platform administration"] --> B{"Explicit administrator permission?"}
    B -->|No| C["Deny and show access reason"]
    B -->|Yes| D["Inspect tenant health and minimum operational data"]
    D --> E["Choose authorized control or review release evidence"]
    E --> F{"Required reason, review and gates pass?"}
    F -->|No| G["Hold control or release and show blocker"]
    G --> E
    F -->|Yes| H["Record reviewed action and execute permitted control"]
    H --> I["Verify audit, recovery and final status"]
```

![Functional flow and screen wireframe](./assets/p-f09.png)

### Screen-by-screen flow

| Screen / step | User action | System response / state |
| --- | --- | --- |
| 1. Admin access | Sign in with explicit platform administrator grant. | Require distinct admin authority and log privileged access; return scoped operational projections. |
| 2. Tenant overview | Inspect user/workspace health, usage, subscription and ongoing incidents. | Show minimum necessary operational data; authorize any cross-tenant investigation separately and record access. |
| 3. Control review | Choose authorized action such as suspend/reactivate, incident escalation or release rollback. | Present consequences, reason and second review where policy requires; preserve data/evidence and record decision. |
| 4. Operations | Review worker/queue, deployment status, restore test and beta release checklist. | Validate monitoring, backups, tenant isolation, recovery and rollback evidence; record release outcome and follow-up owners. |

### Error and recovery

- **Condition:** Admin privilege missing, action scope unclear or security/recovery gate fails.
- **Recovery:** Deny privilege or hold release, show actionable incident; require authorized operator correction.

**Acceptance check.** Normal workspace member cannot access admin view. A gated admin action has clear authorization, reason and audit entry.

### API and data handoff

| Proposed operation | Purpose |
| --- | --- |
| GET /v1/workspaces | List workspaces |
| POST /v1/workspaces | Create workspace |
| PATCH /v1/workspaces/{id} | Update workspace |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |
| GET /v1/organizations | List organizations |
| POST /v1/organizations | Create organization |
| PATCH /v1/organizations/{id} | Update organization |
| GET /v1/workspaces/{workspace_id}/subscriptions | List subscriptions |
| POST /v1/workspaces/{workspace_id}/subscriptions | Create subscription |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |
| GET /v1/workspaces/{workspace_id}/audit-log | List audit log |
| GET /v1/workspaces/{workspace_id}/incidents | List incidents |
| POST /v1/workspaces/{workspace_id}/incidents | Create incident |
| PATCH /v1/workspaces/{workspace_id}/incidents/{id} | Update incident |
| GET /v1/workspaces/{workspace_id}/dispatch/health | Inspect dispatch health |

**Related target entities:** workspaces, organizations, subscriptions, usage_ledger, audit_log, incidents.

## Shared acceptance and state model

- Membership is active, invited, expired or revoked. A session can be active, expired or revoked.
- Workflow draft revision, immutable published version and active environment deployment are separate state records.
- Accepted event, queued run, running step, durable wait, retry attempt and terminal outcome are individually observable.
- Test state is isolated from production. Publication and activation check policy and revision/test evidence.
- Subscription and payment status are distinct; only verified payment events can change entitlement. Usage ledger is append-only and deduplicated.
- Structured API errors should carry stable error code, safe message, resource/node reference and recoverable guidance. Clients should distinguish 401 authentication, 403 scope, 409 revision/idempotency conflict, 422 validation, 429 throttling and 5xx service failure.

## Contract gaps to resolve

- Managed identity provider, password recovery, MFA/SSO setup and initial organization onboarding require selected identity integration.
- Sprint live-run status specifies WebSockets; the proposed API currently has run-events rather than a standalone WebSocket endpoint. Agree on subscription transport, authorization, resumption cursor and stored history recovery.
- Super-admin dashboard and privileged suspension/restore controls lack a dedicated API domain. Add reviewed scope and operations before implementing such controls.
- Production billing, payment/tax configuration, rate policy, audit retention, backup/restore and service region require explicit deployment decisions.

## References

- [Technology architecture](../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf), especially system architecture, workflow publishing and execution trace.
- [API draft](../project-documentation/fnF_OpenAPI.json) and [API reference](../project-documentation/03.fnF_API_Reference.pdf), including domains 01–12 and 17–18.
- [Database design](../project-documentation/04.fnF_Database_Architecture.pdf), [ERD](../project-documentation/fnF_Database_ERD.drawio) and [Sprint plan](../project-documentation/SPRINTS.md).
