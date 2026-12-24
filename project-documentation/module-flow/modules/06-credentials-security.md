# 06. Credentials & security

**Planned release:** R1  |  **Module priority:** High  |  **Feature groups:** 13

Show who can use a connection, what it can access and which workflows would fail if it expired.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Owner, connection manager, builder, agency client |
| Entry point | Settings > Connections / Node > Connection selector |
| Prerequisites | Provider consent, scoped permission, vault available |
| Lifecycle | Draft → Connected → Healthy → Expiring/Failed → Rotated/Revoked |
| Relevant sprint tasks | 1.5,3.1,3.4,6.4 |
| Current repository baseline | No credential records or vault in starter. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [02. Workflow execution engine](./02-workflow-execution-engine.md), [04. Integration management](./04-integration-management.md), [08. Teams & workspaces](./08-teams-workspaces.md), [18. Agency & white-label management](./18-agency-white-label-management.md), [25. AI cost & model management](./25-ai-cost-model-management.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

An owner or builder begins at Settings > Connections, or opens the connection selector from a node. The connection manager selects a provider and environment, reviews minimal scopes, and completes consent directly or via an authorized client. After the vault stores the credential reference, a grant check and test determine whether the connection can be bound. The connection detail then becomes the operating screen for health, expiry, renewal, dependency impact, and rotation. Temporary or sensitive access goes through approval. Execution and audit screens apply sensitive-data detection and masking; the owner can inspect or revoke grants without exposing secret values. Healthy connections hand off to workflow configuration and execution, while blocked connections stay unavailable until remediation.

```mermaid
flowchart TD
    A["Open Connections or node credential selector"] --> B["Choose provider, environment and consent scope"]
    B --> C{"Authorization and health check pass?"}
    C -->|Yes| D["Bind scoped connection to workflow"]
    C -->|No| E["Show test failure and reconnect"]
    E --> B
    D --> F["Monitor health, expiration and dependencies"]
    F --> G{"Renewal, rotation or grant change needed?"}
    G -->|Yes| H["Stage change and request approval when needed"]
    H --> F
    G -->|No| I["Use reference in execution and audit masked logs"]
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [06.01 Credential health](#feature-06-01) | Score validity, granted permissions and remaining lifetime. | High | M06-F02 |
| [06.02 Expiry warnings](#feature-06-02) | Notify owners before a known expiration date. | High | M06-F02 |
| [06.03 Token renewal](#feature-06-03) | Refresh supported OAuth grants and surface reconnection failures. | High | M06-F02 |
| [06.04 Dependency map](#feature-06-04) | List every workflow that uses a connection. | High | M06-F02 |
| [06.05 Rotation](#feature-06-05) | Replace a credential across linked workflows with a staged check. | High | M06-F02 |
| [06.06 Temporary access](#feature-06-06) | Grant access until a specified time and revoke it automatically. | Medium | M06-F02 |
| [06.07 Access approval](#feature-06-07) | Route sensitive connection requests to an administrator. | High | M06-F03 |
| [06.08 Environment separation](#feature-06-08) | Use distinct grants for development, staging and production. | High | M06-F01 |
| [06.09 Sensitive data detection](#feature-06-09) | Identify personal information and secrets in workflow payloads. | High | M06-F03 |
| [06.10 Log masking](#feature-06-10) | Hide sensitive values in logs, samples and shared execution reports. | High | M06-F03 |
| [06.11 Activity history](#feature-06-11) | Record connection use, rotation and permission changes. | High | M06-F03 |
| [06.12 Client portal](#feature-06-12) | Let a client authorize a provider directly without sharing a password. | High | M06-F01 |
| [06.13 Scope guidance](#feature-06-13) | Recommend narrower OAuth permissions where the provider supports them. | Medium | M06-F01 |

## Individual feature flows

Each feature has a dedicated specification and decision flow. The identifiers preserve the product strategy inventory and connect to the grouped parent journeys above.

<a id="feature-06-01"></a>

### Feature 06.01 — Credential health

**Purpose.** Score validity, granted permissions and remaining lifetime.

**Actor and entry.** Connection manager opens Settings > Connections > Connection detail after an initial provider authorization.

**Prerequisites.** A vault reference exists, the environment is selected, and connector-specific validation and scope metadata are available.

**User and system flow**

1. Open the Connections list and inspect the health indicator. The service reads the latest check, granted scopes, expiry and last observation timestamp.
2. Select a connection and press Test connection. The backend performs a minimally scoped provider validation using the vault reference and calculates health from validity, required-scope coverage and remaining lifetime.
3. Review the check breakdown. The UI distinguishes healthy, degraded, expired and unknown status, and shows the specific missing scope or failing check without credentials.
4. Bind or retry the connection as appropriate. A binding is allowed only after policy and validation permit it, and the check is recorded for later review.

```mermaid
flowchart TD
    A["Open connection detail"] --> B["Run provider validation"]
    B --> C{"Valid, required scopes and lifetime sufficient?"}
    C -->|Yes| D["Display healthy result and enable binding"]
    C -->|No| E["Show degraded or unknown reasons"]
    E --> F["Reconnect or retry and record check"]
```

**Edge cases and recovery**

- Provider returns an authorization error: mark the connection invalid and display a reconnect action, without logging response secrets.
- Provider test times out: preserve the previous observation as stale, show unknown status and allow retry rather than claiming health.
- Provider has no explicit expiration date: report unknown lifetime separately and avoid inventing a score component.

**Acceptance criteria.** A test result displays validity, scope coverage, expiry and timestamp, and an expired or invalid connection cannot be used for an unauthorized new binding.

**Related parent journey.** M06-F02. Priority High.

<a id="feature-06-02"></a>

### Feature 06.02 — Expiry warnings

**Purpose.** Notify owners before a known expiration date.

**Actor and entry.** Connection owner opens Connections > Expiration alerts, then reviews expiring entries or a notification's connection link.

**Prerequisites.** An observed finite expiry time, an active connection owner and configured warning thresholds are available.

**User and system flow**

1. Open Expiration alerts and choose a provider connection. The system presents expiration in the user's local time and threshold configuration.
2. Set a supported warning interval and save. An eligible scheduled check uses the connection revision and threshold to emit a deduplicated owner notification.
3. Open the warning and inspect dependent workflows, expiry and renewal capability. The UI offers Renew or Reconnect according to provider metadata.
4. Renew or acknowledge the warning. A new expiration observation replaces warning eligibility and the old warning remains in notification history.

```mermaid
flowchart TD
    A["Open expiry settings"] --> B["Schedule threshold check"]
    B --> C{"Expiry within threshold and warning not sent?"}
    C -->|Yes| D["Notify owner and link connection"]
    C -->|No| E["Skip warning and retain observation"]
    E --> F["Recheck on schedule"]
```

**Edge cases and recovery**

- Unknown expiry: label the date unavailable and use provider failure or status checks rather than artificial countdowns.
- Owner changed after scheduling: re-check ownership at dispatch and send only to the active authorized owner.
- Duplicate worker execution: reuse the connection revision and threshold warning key rather than sending a second notice.

**Acceptance criteria.** Advancing the clock into a configured threshold creates one warning with the correct connection link, while renewing before dispatch suppresses the obsolete warning.

**Related parent journey.** M06-F02. Priority High.

<a id="feature-06-03"></a>

### Feature 06.03 — Token renewal

**Purpose.** Refresh supported OAuth grants and surface reconnection failures.

**Actor and entry.** Owner or connection manager opens an OAuth connection that reports approaching expiry, selects Renew token, or inspects automated renewal status.

**Prerequisites.** The provider supports refresh, the vault holds a refresh grant or equivalent, and the connection is not revoked.

**User and system flow**

1. Open renewal status and select Renew now. The system verifies the actor and provider support, then acquires a connection-specific renewal lock.
2. The backend exchanges the refresh grant and validates returned expiration and scopes. The UI shows a pending check without displaying the token.
3. If validation succeeds, the vault stores a new version atomically and the connection remains healthy. The system updates expiry, releases the lock and audits the renewal.
4. If consent or refresh fails, inspect a sanitized provider reason and choose Reconnect. That initiates a new consent flow under the same scoped connection.

```mermaid
flowchart TD
    A["Open OAuth connection"] --> B["Refresh and stage candidate token"]
    B --> C{"Token valid with required scopes?"}
    C -->|Yes| D["Commit new vault version and expiry"]
    C -->|No| E["Mark reconnection required"]
    E --> F["Start provider consent again"]
```

**Edge cases and recovery**

- Provider invalid_grant or revoked consent: mark reconnection required, halt new runs requiring that connection, and keep the metadata needed for authorized reconnection.
- Provider/network failure: preserve an unexpired previous token, schedule bounded retry and mark status degraded rather than overwriting it.
- Concurrent auto and manual refresh: allow only one vault pointer update, and display the active renewal instead of issuing duplicate exchanges.

**Acceptance criteria.** A successful refresh changes the stored secret version and expiry without exposing token contents or changing existing workflow bindings.

**Related parent journey.** M06-F02. Priority High.

<a id="feature-06-04"></a>

### Feature 06.04 — Dependency map

**Purpose.** List every workflow that uses a connection.

**Actor and entry.** Owner opens Connections > Connection detail > Used by, before changing or removing an integration.

**Prerequisites.** The actor can view the connection metadata and authorized workflow dependency references.

**User and system flow**

1. Open Used by to see linked workflows and their environment, deployment state and owner. The backend resolves connection-reference bindings without retrieving secret material.
2. Filter by draft, published or active deployment and select a dependency. If permitted, the UI navigates to the referring workflow node or published definition.
3. Review the impact summary before Rotate or Revoke. The system recomputes from current references and distinguishes inactive drafts from runtime deployments.
4. Export or record the impact summary when permitted. The generated report contains only authorized identifiers and counts, not credentials or hidden workflow names.

```mermaid
flowchart TD
    A["Open connection usage"] --> B["Resolve referencing workflows and deployments"]
    B --> C{"Actor may see full references?"}
    C -->|Yes| D["Show allowed dependency list and node links"]
    C -->|No| E["Show redacted count and request access"]
    E --> F["Recompute impact before change"]
```

**Edge cases and recovery**

- Workflow membership changed or reference deleted: refresh with current authorization and remove stale entries before an operation proceeds.
- Cross-project or restricted workflow: display an aggregate when permitted and hide the inaccessible name, definition and owner details.
- A running workflow still resolves an older deployed definition: include active runtime references where available, and flag incomplete dependency information if it cannot be determined.

**Acceptance criteria.** Every visible workflow referencing a selected connection is shown with its environment and state, and selecting an authorized entry opens the correct node.

**Related parent journey.** M06-F02. Priority High.

<a id="feature-06-05"></a>

### Feature 06.05 — Rotation

**Purpose.** Replace a credential across linked workflows with a staged check.

**Actor and entry.** Connection manager opens connection detail > Rotate and reviews the impact list before replacing an API key or OAuth credential.

**Prerequisites.** Current vault reference, replacement provider credential or consent grant, required permission and a feasible test or validation method.

**User and system flow**

1. Select Rotate and inspect dependent workflows. The UI explains the current revision and expected impact before accepting new provider authorization or key input.
2. Submit the replacement to a secure input or OAuth consent step. The vault creates a staged secret version while active bindings continue using the previous approved reference.
3. Run the staged credential check for required scopes and representative connector operations. The UI displays pass, fail and any affected dependencies.
4. Confirm cutover after a successful check. The system atomically promotes the tested version, updates the active connection revision and audits the change, while new executions resolve the new version.

```mermaid
flowchart TD
    A["Review rotation impact"] --> B["Store candidate vault version and test"]
    B --> C{"Replacement meets scope and test policy?"}
    C -->|Yes| D["Promote version and audit cutover"]
    C -->|No| E["Keep current version active"]
    E --> F["Correct credential or cancel"]
```

**Edge cases and recovery**

- Old key revoked before cutover: mark degradation and surface affected workflows, then complete reconnection without claiming uninterrupted execution.
- Candidate fails scope validation: leave the existing active version untouched and show exact missing permissions.
- Execution already holds a previous version: retain it only for the explicitly permitted in-flight interval and prevent new assignments to an obsolete version.

**Acceptance criteria.** A failed staged test leaves all active bindings on the previous revision, while a successful confirmation updates subsequent authorized execution references consistently.

**Related parent journey.** M06-F02. Priority High.

<a id="feature-06-06"></a>

### Feature 06.06 — Temporary access

**Purpose.** Grant access until a specified time and revoke it automatically.

**Actor and entry.** Workspace owner opens Connection detail > Access grants and selects Grant temporary access.

**Prerequisites.** Recipient has eligible workspace/project membership, role permits this grant and the owner can set expiration.

**User and system flow**

1. Choose a user, allowed operation or scope and an expiration timestamp. The UI previews effective access in the chosen environment.
2. Review and confirm. The service validates the recipient and expiry against grant policy, then creates an active, time-limited grant and audit event.
3. Recipient opens the selector and binds or uses the connection within the approved scope. Runtime access decisions check the grant's expiry, even if the cleanup task has not run.
4. At the expiry timestamp, the grant is displayed as expired and no new access is authorized. Owner can inspect history or request an explicitly new grant.

```mermaid
flowchart TD
    A["Open temporary grant form"] --> B["Select recipient and expiry"]
    B --> C{"Recipient scope and expiry allowed?"}
    C -->|Yes| D["Activate time-limited grant and schedule expiry"]
    C -->|No| E["Reject invalid grant and explain limit"]
    E --> F["Edit eligibility or expiration"]
```

**Edge cases and recovery**

- Timestamp is in the past or exceeds the policy maximum: reject before persisting and explain the allowable interval.
- Recipient membership is revoked before expiry: effective access stops immediately regardless of the expiration date.
- Expiry notification job is delayed: deny access by timestamp check and reconcile the expired state on the next check.

**Acceptance criteria.** A recipient can use the granted scope before the chosen expiry and is denied by the runtime authorization check after it, even with a stale UI session.

**Related parent journey.** M06-F02. Priority Medium.

<a id="feature-06-07"></a>

### Feature 06.07 — Access approval

**Purpose.** Route sensitive connection requests to an administrator.

**Actor and entry.** Builder selects a restricted connection in a workflow node and clicks Request access, then an eligible administrator opens the approval inbox.

**Prerequisites.** The connection is discoverable to the requester, the requested scope and environment are valid, and an approval policy identifies eligible reviewers.

**User and system flow**

1. Choose the restricted connection and enter the reason, workflow and required operation. The UI previews requested scope and duration before submission.
2. Submit the request. The service stores a pending approval with immutable request details and deduplicates equivalent outstanding requests.
3. Administrator opens the request, checks workflow impact and approves with a bounded scope or rejects with a reason. The server records the decision after rechecking approver permission.
4. Requester sees the decision. On approval, effective connection grant is created and selector refreshes available credentials. Rejection leaves the workflow unbound and offers a revised request.

```mermaid
flowchart TD
    A["Request restricted access"] --> B["Administrator reviews scope and reason"]
    B --> C{"Approve within grant policy?"}
    C -->|Yes| D["Create authorized grant and notify builder"]
    C -->|No| E["Record denial with reason"]
    E --> F["Revise request or choose permitted connection"]
```

**Edge cases and recovery**

- Reviewer loses admin permission before deciding: reject the decision and reassign through policy without creating a grant.
- Requester requests more scope than the administrator may delegate: reject or approve only the explicit narrower scope, preserving the original request for audit.
- Connection is revoked while pending: cancel the unusable request and remove the connection from selectable options.

**Acceptance criteria.** An approved eligible request produces only the approved grant, while denied and stale requests remain unable to bind or execute.

**Related parent journey.** M06-F03. Priority High.

<a id="feature-06-08"></a>

### Feature 06.08 — Environment separation

**Purpose.** Use distinct grants for development, staging and production.

**Actor and entry.** Builder opens the node's connection selector for a development, staging or production workflow environment.

**Prerequisites.** Workspace environments exist and each available connection has explicit environment grants.

**User and system flow**

1. Choose the workflow environment. The selector requests only credentials whose environment grants and connector operations match the node.
2. Pick a listed credential, test the node and save the binding. The service persists a connection reference alongside its explicit target environment.
3. Promote the workflow to staging or production. The promotion screen checks all required bindings and seeks target-environment mappings instead of copying secrets.
4. Resolve missing mappings or request access. If all bindings pass, the deployment retains environment-specific references and runtime enforces them.

```mermaid
flowchart TD
    A["Select workflow environment"] --> B["Filter and validate connection grants"]
    B --> C{"Every target binding has valid environment grant?"}
    C -->|Yes| D["Save or promote with scoped references"]
    C -->|No| E["Block promotion and show missing bindings"]
    E --> F["Map allowed target connections"]
```

**Edge cases and recovery**

- Development credential is selected during production promotion: reject even if the provider account itself works.
- A user is allowed in source but not target environment: block promotion approval and show request-access action.
- A connection grant disappears after promotion: runtime fails authorization for the affected operation and displays an owner-facing incident.

**Acceptance criteria.** A production deployment cannot use a dev-only credential, and a valid target binding is required before activation.

**Related parent journey.** M06-F01. Priority High.

<a id="feature-06-09"></a>

### Feature 06.09 — Sensitive data detection

**Purpose.** Identify personal information and secrets in workflow payloads.

**Actor and entry.** Builder opens workflow settings > Data policy or an execution payload inspector to review detected personal information or secrets.

**Prerequisites.** An approved detection policy and accessible workflow payload or sample exist. Detection services receive only permitted data.

**User and system flow**

1. Select data policy and enable supported sensitive-data categories and actions. The UI previews what will be flagged, masked or blocked.
2. Run an authorized sample or inspect a recent result. The service evaluates allowed payload fields before display, persistence or forwarding according to policy.
3. Review detected fields and confidence. The UI identifies paths and categories using redacted examples, and offers policy-permitted correction or exception request.
4. Accept policy results or resolve false positives. Persist classification metadata, not raw sensitive snippets, and apply the selected action on later executions.

```mermaid
flowchart TD
    A["Open workflow data policy"] --> B["Evaluate approved payload fields"]
    B --> C{"Sensitive category detected?"}
    C -->|Yes| D["Apply block or mask and flag redacted path"]
    C -->|No| E["Continue with permitted payload"]
    E --> F["Record scan status and policy version"]
```

**Edge cases and recovery**

- False positive in a permitted field: allow only reviewed, scoped exceptions and retain a policy/audit reference.
- Payload unavailable or scanning service fails: mark scan status unknown and enforce the configured fail-closed rule for protected operations.
- Nested or large payload exceeds scanner capacity: report incomplete scanning explicitly, then block or redact according to policy.

**Acceptance criteria.** A test payload containing a configured secret pattern is flagged using a redacted field path and is blocked or sanitized under the selected policy before exposure.

**Related parent journey.** M06-F03. Priority High.

<a id="feature-06-10"></a>

### Feature 06.10 — Log masking

**Purpose.** Hide sensitive values in logs, samples and shared execution reports.

**Actor and entry.** Workspace administrator opens Settings > Security > Log masking; operator observes an execution inspector or exports a shared report.

**Prerequisites.** An applicable policy defines secret categories, trusted destinations and authorized reveal behavior.

**User and system flow**

1. Configure mask rules by data classification or field path and test on an approved fixture. The preview shows redacted values while retaining field names and operational metadata.
2. Save policy. The system versions the rule and applies it at supported log creation, sample display and report generation boundaries.
3. Open a run, sample or share preview. The UI presents sanitized payloads and an indicator of masked content, without permitting raw values through download shortcuts.
4. If a reveal is explicitly permitted, request audited, tightly scoped access through policy rather than modifying the global masking rule.

```mermaid
flowchart TD
    A["Configure masking rules"] --> B["Sanitize test fixture and persist policy"]
    B --> C{"Field matches masking rule?"}
    C -->|Yes| D["Store or display redacted representation"]
    C -->|No| E["Display permitted content only"]
    E --> F["Apply policy to log, sample and report"]
```

**Edge cases and recovery**

- Secrets embedded in nested JSON or URL query fields: apply supported recursive masking and sanitize before logging the raw value.
- Mask policy changes after a log was written: apply current access policy at read/export time, preserving the earlier policy audit trail.
- User attempts export through a direct link: recheck permission and sanitize generated output rather than returning unsanitized internal content.

**Acceptance criteria.** A known secret never appears in a visible masked log, sample or generated shared report, and masked fields retain useful path context.

**Related parent journey.** M06-F03. Priority High.

<a id="feature-06-11"></a>

### Feature 06.11 — Activity history

**Purpose.** Record connection use, rotation and permission changes.

**Actor and entry.** Security administrator opens Connection detail > Activity or workspace audit history and filters actions by connection.

**Prerequisites.** Audit event records exist and the actor has audit visibility in the relevant workspace/project.

**User and system flow**

1. Open Activity history. The service lists chronological connection metadata events for use, grant changes, rotations and revocation with sanitized summaries.
2. Filter by actor, operation, date and environment. The result links authorized workflow/run IDs and shows the outcome and timestamp.
3. Select an event to inspect the previous and resulting connection metadata or approval reference. The UI never displays credential values or provider secrets.
4. Download an authorized redacted audit extract if supported. The service rechecks export scope and records the export action itself.

```mermaid
flowchart TD
    A["Open connection activity"] --> B["Query and redact matching records"]
    B --> C{"Audit visibility granted?"}
    C -->|Yes| D["Show event timeline and linked references"]
    C -->|No| E["Hide restricted details and deny export"]
    E --> F["Request audit permission or alter filters"]
```

**Edge cases and recovery**

- Actor or workflow removed after the event: preserve the historic ID/label permitted by retention policy instead of losing the trace.
- Failed connection operation: record error category and outcome without including sensitive request/body contents.
- Large event range: paginate results and show retention limits clearly rather than returning a deceptively complete timeline.

**Acceptance criteria.** Using a connection and rotating it produces distinct auditable entries with actor, time, sanitized operation and result, and hidden cross-project details remain hidden.

**Related parent journey.** M06-F03. Priority High.

<a id="feature-06-12"></a>

### Feature 06.12 — Client portal

**Purpose.** Let a client authorize a provider directly without sharing a password.

**Actor and entry.** Client user opens a client portal invitation or connection authorization link and selects a supported provider.

**Prerequisites.** The link identifies authorized client workspace, connection intent and provider, and is unexpired and single-purpose.

**User and system flow**

1. Open the portal link and review the provider, client workspace and requested permissions. The system validates the invitation and client authorization before presenting consent.
2. Choose Authorize provider. For OAuth, the portal redirects directly to the provider and preserves a bound state value and redirect intent.
3. Complete provider consent. The backend verifies state, exchanges authorization securely and stores a vault reference for the client's scoped connection.
4. Return to the portal confirmation. The authorized team sees connection state and grant availability but never sees the client's login credentials. The client may revoke or reconnect depending on policy.

```mermaid
flowchart TD
    A["Open client authorization link"] --> B["Complete provider-hosted consent"]
    B --> C{"State and granted scopes valid?"}
    C -->|Yes| D["Store client-scoped reference and confirm"]
    C -->|No| E["Reject callback and show expired or denied status"]
    E --> F["Request fresh client authorization"]
```

**Edge cases and recovery**

- Client cancels consent: leave intent pending or declined and display a retry path without creating a valid connection.
- Expired link or state mismatch: reject callback, log a sanitized security event and require new intent.
- Existing connection for same client/provider: offer authorized reconnect instead of silently replacing an active credential.

**Acceptance criteria.** A client can authorize a provider without sharing passwords with a builder, and credentials are stored only under the intended client's scoped connection.

**Related parent journey.** M06-F01. Priority High.

<a id="feature-06-13"></a>

### Feature 06.13 — Scope guidance

**Purpose.** Recommend narrower OAuth permissions where the provider supports them.

**Actor and entry.** Builder opens connection setup > Review OAuth scopes before clicking provider authorization.

**Prerequisites.** The connector registry identifies required operations, their minimum declared scopes and the provider's authorization capabilities.

**User and system flow**

1. Select the intended connector operations. The setup screen lists requested scopes classified as required or optional from registry metadata.
2. Review recommendations. The system compares broader selection to known minimum supported grants and explains which operations would be unavailable if narrower scopes are chosen.
3. Choose the narrower compatible scope set or explicitly review a needed broader request. Provider consent receives the chosen supported request.
4. After authorization, check actual granted scopes against requested operations. The UI reports missing or broader-than-requested grants and requires correction where policy demands it.

```mermaid
flowchart TD
    A["Review requested operations"] --> B["Compare selected scopes with declared minimum"]
    B --> C{"Narrow supported scope set covers operations?"}
    C -->|Yes| D["Recommend least-privileged supported consent"]
    C -->|No| E["Explain unsupported or missing scope mapping"]
    E --> F["Revise operations or review broader request"]
```

**Edge cases and recovery**

- Provider supports only a broad bundled scope: disclose the actual grant and require policy/admin review where needed rather than claiming narrower consent.
- Provider returns fewer scopes than requested: disable operations that are not covered and offer incremental consent if supported.
- Registry scope metadata is absent or stale: show guidance unavailable and require manual validation of the selected connector grant.

**Acceptance criteria.** Selecting a known limited set of operations produces the corresponding supported minimum scope recommendation and verifies the resulting grant against those operations.

**Related parent journey.** M06-F01. Priority Medium.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M06-F01 — Connect account and grant use

![Functional flow diagram and primary screen wireframe for Connect account and grant use](../assets/m06-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Connection list | Choose provider, environment and auth type. | Create scoped draft and provider consent state. |
| 2. Authorization | Authorize OAuth or enter key in write-only field. | Exchange and vault secret server-side; report scopes without returning token. |
| 3. Access request | Request use or temporary access. | Record exact scope/environment and pending approver. |
| 4. Inspector | Choose approved connection and test. | Validate health and store reference rather than secret value. |

### Error and alternate path

- **Condition:** Callback fails or scope declined.
- **Recovery:** Keep draft disconnected or grant denied, link setup recovery.

**Acceptance check.** Builder uses authorized test credential without seeing raw value.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |
| PATCH /v1/workspaces/{workspace_id}/connections/{id} | Update connection |
| GET /v1/workspaces/{workspace_id}/connection-grants | List connection grants |
| POST /v1/workspaces/{workspace_id}/connection-grants | Create connection grant |
| GET /v1/workspaces/{workspace_id}/credential-versions | List credential versions |

**Related target entities:** connections, connection_grants, credential_versions.

**Interface details still to define.**

- A dedicated connection access-request state and approval route are proposed; connection grants and task approval contracts can support the workflow.

**Feature groups covered** — 06.08, 06.12, 06.13.

## Flow M06-F02 — Health, renewal and rotation

![Functional flow diagram and primary screen wireframe for Health, renewal and rotation](../assets/m06-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Health | Inspect failing or expiring credentials. | Display provider status and scheduled refresh/warning. |
| 2. Dependencies | Inspect workflows and temporary grants. | List authorized graph/deployment bindings and impact. |
| 3. Rotation | Authorize and test replacement token. | Create vault version, verify scope and atomically switch valid active reference. |
| 4. Rotation | Retire old version or expired grant. | Revoke provider access where supported and recheck execution grants; audit. |

### Error and alternate path

- **Condition:** Replacement test fails or run has uncertain provider state.
- **Recovery:** Keep valid old version or pause affected actions; require explicit renewal.

**Acceptance check.** Rotation changes future lookup while preserving references, and failed replacement never becomes active.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |
| PATCH /v1/workspaces/{workspace_id}/connections/{id} | Update connection |
| GET /v1/workspaces/{workspace_id}/credential-versions | List credential versions |
| GET /v1/workspaces/{workspace_id}/connection-grants | List connection grants |
| POST /v1/workspaces/{workspace_id}/connection-grants | Create connection grant |
| DELETE /v1/workspaces/{workspace_id}/connection-grants/{id} | Remove connection grant |
| GET /v1/workspaces/{workspace_id}/connection-checks | List connection checks |
| POST /v1/workspaces/{workspace_id}/connection-checks | Create connection check |

**Related target entities:** connections, credential_versions, connection_grants, connection_checks.

**Interface details still to define.**

- node-bindings has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 06.01, 06.02, 06.03, 06.04, 06.05, 06.06.

## Flow M06-F03 — Govern sensitive data and access

![Functional flow diagram and primary screen wireframe for Govern sensitive data and access](../assets/m06-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Access review | Review requested activity and scope. | Check authority and approval constraints; display dependent workflow. |
| 2. Security policy | Set masks and sensitive-field rules. | Validate safe test data; enforce data filtering before persistence and display. |
| 3. Access review | Approve/deny and set expiry. | Create bounded grant from decision and enforce at API and worker. |
| 4. Audit | Inspect renewals, use and changes. | Show immutable actor/time/resource/outcome evidence, redacted. |

### Error and alternate path

- **Condition:** Secret pasted into graph or sensitive log.
- **Recovery:** Block/warn per policy and point to vault; redact and record security event.

**Acceptance check.** Revoking grant prevents subsequently dispatched actions and leaves audit trail.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/connection-grants | List connection grants |
| POST /v1/workspaces/{workspace_id}/connection-grants | Create connection grant |
| GET /v1/workspaces/{workspace_id}/policies | List policies |
| POST /v1/workspaces/{workspace_id}/policies | Create policy |
| PATCH /v1/workspaces/{workspace_id}/policies/{id} | Update policy |
| GET /v1/workspaces/{workspace_id}/audit-log | List audit log |

**Related target entities:** connection_grants, policies, audit_log.

**Interface details still to define.**

- A dedicated connection access-request state and approval route are proposed; connection grants and task approval contracts can support the workflow.

**Feature groups covered** — 06.07, 06.09, 06.10, 06.11.

## Rules, state and acceptance

- Environment and workspace boundaries apply to credentials. Recheck permissions at activity execution even for published versions.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M06-F01 — Builder uses authorized test credential without seeing raw value.
- [ ] M06-F02 — Rotation changes future lookup while preserving references, and failed replacement never becomes active.
- [ ] M06-F03 — Revoking grant prevents subsequently dispatched actions and leaves audit trail.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 9](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 02 Organizations & access, 03 Projects & governance, 05 Reviews & deployment, 07 Connections & secrets, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
