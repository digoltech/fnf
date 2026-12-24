# 23. Embedded automation SDK

**Planned release:** R3  |  **Module priority:** Very High  |  **Feature groups:** 8

Allow SaaS companies to put automation inside their own products. The host application supplies the tenant and user context for every action.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Host SaaS developer, host admin, embedded customer, support operator |
| Entry point | Developer > Embedded Apps > New / Host application |
| Prerequisites | Host backend identity, approved origin, tenant mapping and delegated scopes |
| Lifecycle | App draft → Configured → Test session → Active → Revoked |
| Relevant sprint tasks | R3 embedded SDK |
| Current repository baseline | No embedded sessions or SDK in starter. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [04. Integration management](./04-integration-management.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [06. Credentials & security](./06-credentials-security.md), [08. Teams & workspaces](./08-teams-workspaces.md), [18. Agency & white-label management](./18-agency-white-label-management.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

The module flow begins from its product navigation entry point. The primary feature groups below define independent entry points and handoffs; the individual feature flows then expand each named operation.

```mermaid
flowchart TD
    A["Developer opens Embedded Apps"] --> B["Register host origin and scope"]
    B --> C["Host server mints tenant-bound test session"]
    C --> D{"Session and tenant valid?"}
    D -->|Yes| E["Load embedded editor/connections or run view"]
    E --> F["Save approved workflow and inspect allowed history"]
    F --> G["Revoke/rotate session or credentials"]
    D -->|No| H["Deny mismatched origin or reauthenticate"]
    H --> C
```

### Module navigation and feature handoffs

- **M23-F01.** Server interfaces, Identity & permissions, Developer experience.
- **M23-F02.** Embedded editor, Connector extensions, Embedded accounts, Embedded AI assistant.
- **M23-F03.** Runtime visibility.

A feature can be opened independently from its relevant screen when its prerequisites are met. System transitions, access checks and failure paths follow the parent lifecycle rather than creating a separate execution engine.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [23.01 Embedded editor](#feature-23-01) | Provide a React component and JavaScript SDK for the workflow builder, including host themes and white-label controls. | High | M23-F02 |
| [23.02 Server interfaces](#feature-23-02) | Offer a Python SDK and REST API to provision workspaces, execute workflows and retrieve run status. | High | M23-F01 |
| [23.03 Identity & permissions](#feature-23-03) | Use single sign-on, tenant-specific grants and scoped sessions. Verify host identity before creating an embedded session. | High | M23-F01 |
| [23.04 Connector extensions](#feature-23-04) | Allow each host product to register custom nodes and offer customer-specific integrations. | High | M23-F02 |
| [23.05 Embedded accounts](#feature-23-05) | Let customers authorize connections inside the host application and replace expired grants without leaving it. | High | M23-F02 |
| [23.06 Runtime visibility](#feature-23-06) | Expose execution history, status and usage tracking in the host product. Keep results isolated by customer. | High | M23-F03 |
| [23.07 Developer experience](#feature-23-07) | Provide integration guides, a sandbox environment, example apps and an interactive API playground. | High | M23-F01 |
| [23.08 Embedded AI assistant](#feature-23-08) | Draft workflows using only the host’s approved operations and the current customer’s permissions. | Medium | M23-F02 |

## Individual feature flows

The following feature specifications expand the parent journeys into the user-facing interaction and corresponding backend behavior. Each flow is a proposed implementation contract for the named source feature.

<a id="feature-23-01"></a>

### Feature 23.01 — Embedded editor

**Purpose and result.** Provide a React component and JavaScript SDK for the workflow builder, including host themes and white-label controls.

**Actor.** Host SaaS developer and embedded customer.

**Entry screen.** Host product > Embedded editor.

**Prerequisites.** Registered app, verified host origin, authorized session.

**Priority and parent journey.** High · M23-F02.

**User-side journey and system behavior**

1. **Choose workflow editor component in host application.** Verify app/session, origin, tenant and project before loading filtered nodes and resource list.
2. **Customer creates or opens draft and edits permitted graph.** Use same graph schema and revision checks; save own workspace draft without exposing outside catalog.
3. **Configure or preview authorized host theme and white-label options.** Verify branding changes for the registered app, preview the embedded viewport with its host theme, and preserve accessible validation, status, keyboard focus and required control labels. Publish only reviewed theme settings.
4. **Validate and navigate to available publish/review action.** Enforce delegated scopes and policy; show permitted next step and actual run visibility.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open host editor with scoped session"] --> B{"Tenant, origin and grants valid?"}
    B -->|No| E["Request reauthentication or permission"]
    B -->|Yes| C["Load own draft and preview authorized theme"]
    C --> D["Edit graph, validate and save revision"]
    D --> F{"Publish action delegated?"}
    F -->|Yes| G["Open permitted review or release"]
    F -->|No| H["Keep editable private draft"]
```

**Edge cases and recovery**

- **Host token expires during editing.** Preserve eligible unsaved local draft and deny server write until valid session obtained.
- **Host theme hides required status/control.** Retain accessible validation, permission and error states in embedded layout.

**Acceptance criteria.** Two tenants see own embedded drafts only and editor uses same graph revision rules.

<a id="feature-23-02"></a>

### Feature 23.02 — Server interfaces

**Purpose and result.** Offer a Python SDK and REST API to provision workspaces, execute workflows and retrieve run status.

**Actor.** Host backend developer.

**Entry screen.** Developer > Embedded Apps > API setup.

**Prerequisites.** App registration, server credentials and tenant-provisioning policy.

**Priority and parent journey.** High · M23-F01.

**User-side journey and system behavior**

1. **Read server SDK instructions and configure credential on host backend.** Issue scoped API access and document authentication; do not expose server key to browser.
2. **Provision or resolve host tenant/user mapping.** Verify host server identity and deterministic tenant relationship; reject conflicting IDs.
3. **Mint or call permitted workflow API using delegated scope.** Validate resource, grant, idempotency and request body, return safe response/error to host.

**Feature decision flow**

```mermaid
flowchart TD
    A["Read server SDK instructions and configure credential on host backend"] --> B["Provision or resolve host tenant/user mapping"]
    B --> C{"Authenticated host server and tenant mapping valid?"}
    C -->|Yes| D["Return scoped application response"]
    C -->|No| E["Deny and show server-side correction"]
    E --> B
```

**Edge cases and recovery**

- **Host sends same provision request twice.** Use stable external tenant key/idempotency to return existing mapping.
- **Host requests broader permission than registered app.** Reject excessive scope and explain allowed grants.

**Acceptance criteria.** Server interfaces create/resolve a tenant once and never grant blanket access across customer tenants.

<a id="feature-23-03"></a>

### Feature 23.03 — Identity & permissions

**Purpose and result.** Use single sign-on, tenant-specific grants and scoped sessions. Verify host identity before creating an embedded session.

**Actor.** Host administrator and embedded user.

**Entry screen.** Developer > Identity & Permissions.

**Prerequisites.** Registered app, external identity mapping and member scope.

**Priority and parent journey.** High · M23-F01.

**User-side journey and system behavior**

1. **Configure SSO and trusted origin with scope list.** Validate issuer/app credentials and store allowed roles/origins; keep server credentials protected.
2. **Host backend requests session for authenticated tenant user.** Check app, host identity, local member association, permitted project and requested scope.
3. **User opens embed and performs permitted action.** Verify origin, expiry and intersection of app/member permissions on every request.

**Feature decision flow**

```mermaid
flowchart TD
    A["Configure SSO and trusted origin with scope list"] --> B["Host backend requests session for authenticated tenant user"]
    B --> C{"Origin, membership and session scope valid?"}
    C -->|Yes| D["Open app with least privilege"]
    C -->|No| E["Deny request and renew authorized session"]
    E --> B
```

**Edge cases and recovery**

- **Session minted for another workspace.** Reject object access and do not use tenant ID supplied by browser as authority.
- **User role revoked after session issue.** Recheck effective grant and invalidate disallowed actions immediately.

**Acceptance criteria.** Embedding origin and unrelated tenant cannot use token minted for a different app/user.

<a id="feature-23-04"></a>

### Feature 23.04 — Connector extensions

**Purpose and result.** Allow each host product to register custom nodes and offer customer-specific integrations.

**Actor.** Host developer and connector reviewer.

**Entry screen.** Developer > Embedded App > Connector extensions.

**Prerequisites.** Reviewed connector metadata, host app scopes, local provider access.

**Priority and parent journey.** High · M23-F02.

**User-side journey and system behavior**

1. **Select connector extension or import private operation draft.** Resolve allowed connector version, validate schema and mark need for private review.
2. **Define host-visible node operations and dynamic forms.** Limit operation set by app scope, bind field schema and display required permissions.
3. **Test and publish extension to approved host catalog.** Run fixtures with test connection, pin version and expose only certified operations to embedded session.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select connector extension or import private operation draft"] --> B["Define host-visible node operations and dynamic forms"]
    B --> C{"Extension reviewed and scoped?"}
    C -->|Yes| D["Offer operation in embedded node catalog"]
    C -->|No| E["Keep extension in private draft"]
    E --> B
```

**Edge cases and recovery**

- **Host extension is upgraded incompatibly.** Keep previous pin, show validation errors and require compatible migration.
- **Customer lacks connection scope.** Prompt customer to authorize local account; operation may be visible but blocked before execution.

**Acceptance criteria.** Host extension appears only in authorized app catalog and unavailable version does not alter live graph.

<a id="feature-23-05"></a>

### Feature 23.05 — Embedded accounts

**Purpose and result.** Let customers authorize connections inside the host application and replace expired grants without leaving it.

**Actor.** Embedded customer.

**Entry screen.** Embedded editor > Connect account.

**Prerequisites.** Valid embedded session and provider consent option.

**Priority and parent journey.** High · M23-F02.

**User-side journey and system behavior**

1. **Click Connect from selected node and review provider scope.** Initiate workspace-local protected authorization state with session/app binding.
2. **Complete provider consent and return to host page.** Exchange token server-side, vault secret, verify granted scopes and link local connection.
3. **Select connection in node inspector and test authorized operation.** Validate target project/environment and store connection reference; show health without exposing token.

**Feature decision flow**

```mermaid
flowchart TD
    A["Click Connect from selected node and review provider scope"] --> B["Complete provider consent and return to host page"]
    B --> C{"Provider authorization and local grant valid?"}
    C -->|Yes| D["Bind connection to customer workflow"]
    C -->|No| E["Show reconnect or request access"]
    E --> B
```

**Edge cases and recovery**

- **OAuth callback belongs to different app/tenant.** Reject callback state and leave connection disconnected.
- **Customer cancels consent.** Return to inspector with draft intact and status not connected.

**Acceptance criteria.** Embedded account remains local to the customer's workspace and host/browser cannot inspect token.

<a id="feature-23-06"></a>

### Feature 23.06 — Runtime visibility

**Purpose and result.** Expose execution history, status and usage tracking in the host product. Keep results isolated by customer.

**Actor.** Embedded operator.

**Entry screen.** Host product > Executions.

**Prerequisites.** Delegated run access, scoped session and published version.

**Priority and parent journey.** High · M23-F03.

**User-side journey and system behavior**

1. **Open execution list and filter by status.** Query authorized run projections using host-bound session and page limits.
2. **Inspect run detail, active node and redacted results.** Return only permitted version/step events; reconnect via stored cursor after lost live update.
3. **Inspect usage for the permitted embedded tenant and app.** Return scoped execution counts and attributed model or connector usage where authorized; disclose estimated cost, unknown prices and reporting freshness.
4. **Select allowed operation such as authorized manual run/cancel and inspect receipt.** Check action scope, run state and idempotency before dispatch; show authoritative result.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open embedded execution list"] --> B["Inspect authorized run and tenant-scoped usage"]
    B --> C{"Selected run action permitted?"}
    C -->|Yes| D["Validate state and dispatch eligible control"]
    D --> F["Display receipt and refresh persisted history"]
    C -->|No| E["Show current access or state block"]
    E --> B
```

**Edge cases and recovery**

- **Session revoked while run is open.** Stop fetching protected info and force scoped reauthentication; no subsequent action accepted.
- **Event feed disconnects.** Use stored history/cursor when authorization remains valid, don't infer completion.

**Acceptance criteria.** An embedded viewer sees only assigned runs and cannot cancel without delegated action grant.

<a id="feature-23-07"></a>

### Feature 23.07 — Developer experience

**Purpose and result.** Provide integration guides, a sandbox environment, example apps and an interactive API playground.

**Actor.** Host developer.

**Entry screen.** Developer > Integration guide and test console.

**Prerequisites.** Registered sandbox app and server identity.

**Priority and parent journey.** High · M23-F01.

**User-side journey and system behavior**

1. **Choose frontend/backend SDK language and copy scoped setup example.** Generate app-specific non-secret route/config example with auth and tenant mapping steps.
2. **Run test session and verify allowed / denied cases.** Mint short-lived sandbox token, display permitted API/event results and expected authorization errors.
3. **Inspect diagnostic and version compatibility report.** Record SDK version, origin and errors; show corrections and guides before production enablement.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose frontend/backend SDK language and copy scoped setup example"] --> B["Run test session and verify allowed / denied cases"]
    B --> C{"Test console authorization and compatibility pass?"}
    C -->|Yes| D["Mark sandbox ready for integration"]
    C -->|No| E["Correct SDK/version/origin configuration"]
    E --> B
```

**Edge cases and recovery**

- **SDK version incompatible with API version.** Show supported range and upgrade guidance with no implicit production change.
- **Host integration leaks credential in test payload.** Mask logged values, block client-side secret exposure and advise server configuration.

**Acceptance criteria.** Developer can identify expected test denial for another tenant and successfully open its own sandbox editor.

<a id="feature-23-08"></a>

### Feature 23.08 — Embedded AI assistant

**Purpose and result.** Draft workflows using only the host’s approved operations and the current customer’s permissions.

**Actor.** Embedded customer.

**Entry screen.** Host product > Editor > Assistant.

**Prerequisites.** Approved model, embedded project and budget scopes.

**Priority and parent journey.** Medium · M23-F02.

**User-side journey and system behavior**

1. **Open assistant and describe workflow requirement.** Send only scoped redacted context, allowed registry and app/model policy to AI gateway.
2. **Review proposed graph, clarify missing details and correct uncertain mapping.** Validate structured output, identify missing local connections and unsupported actions.
3. **Accept draft and continue to editor checks.** Save authorized draft in tenant project; preserve prior graph and do not auto-publish.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open assistant and describe workflow requirement"] --> B["Review proposed graph, clarify missing details and correct uncertain mapping"]
    B --> C{"Generated graph valid and permitted?"}
    C -->|Yes| D["Open reviewed editable draft"]
    C -->|No| E["Ask for clarification or manual edit"]
    E --> B
```

**Edge cases and recovery**

- **AI proposes connector outside host scope.** Reject/flag node and return supported alternatives.
- **Embedded session expires while model responds.** Retain safe response only if allowed; reauthenticate before persisting graph.

**Acceptance criteria.** AI draft remains inside embedded customer's grants and invalid model response cannot deploy workflow.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M23-F01 — Register host application and provision tenant

![Functional flow diagram and primary screen wireframe for Register host application and provision tenant](../assets/m23-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. App registration | Create app, declare approved origins and scopes. | Create scoped app configuration and server credentials; validate environment and allowed origin. |
| 2. Host setup | Generate backend SDK/API example and configure tenant mapping. | Document authenticated host-server request and deterministic external tenant mapping; no credentials in browser. |
| 3. Session test | From host server mint session for permitted user/tenant. | Verify app, host identity, membership/grants, origin and TTL; issue tightly scoped short-lived token. |
| 4. Test console | Open host test page and confirm tenant switch/expiry. | Verify resource access and reject mismatched tenant/origin; log test evidence. |

### Error and alternate path

- **Condition:** Unknown tenant, origin mismatch or expired token.
- **Recovery:** Deny session/access and guide host backend to mint a valid authorized session.

**Acceptance check.** Two host customers cannot read or act on each other's automation resources.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/embedded-apps | List embedded apps |
| POST /v1/workspaces/{workspace_id}/embedded-apps | Create embedded app |
| PATCH /v1/workspaces/{workspace_id}/embedded-apps/{id} | Update embedded app |
| GET /v1/workspaces/{workspace_id}/embedded-sessions | List embedded sessions |
| POST /v1/workspaces/{workspace_id}/embedded-sessions | Mint an embedded session |
| GET /v1/workspaces | List workspaces |
| POST /v1/workspaces | Create workspace |
| PATCH /v1/workspaces/{id} | Update workspace |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |
| GET /v1/workspaces/{workspace_id}/memberships | List memberships |
| GET /v1/workspaces/{workspace_id}/api-keys | List api keys |
| POST /v1/workspaces/{workspace_id}/api-keys | Create api key |

**Related target entities:** embedded_apps, embedded_sessions, workspaces, memberships, api_keys.

**Feature groups covered** — 23.02, 23.03, 23.07.

## Flow M23-F02 — Offer embedded editor and connections

![Functional flow diagram and primary screen wireframe for Offer embedded editor and connections](../assets/m23-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Host embed | Load editor with valid tenant session. | Verify token, app and origin; render only allowed resources with limited navigation. |
| 2. Connector catalog | Choose approved host-specific or registry extension. | Filter operation schema and permissions for app/session; bind host-local installed connector. |
| 3. Connect account | Authorize customer's provider inside embedded flow. | Use scoped redirect state, store connection in customer workspace; never send raw token to host page. |
| 4. AI assistant | Generate/edit draft and validate graph. | Use approved scoped model context, preserve user review; save only allowed workflow draft. |

### Error and alternate path

- **Condition:** Session expires mid-edit or missing connector grant.
- **Recovery:** Preserve eligible local draft and request reauthentication or access; no silent cross-tenant change.

**Acceptance check.** Embedded customer builds a valid workflow and authorizes only its own account.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/embedded-sessions | List embedded sessions |
| POST /v1/workspaces/{workspace_id}/embedded-sessions | Mint an embedded session |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |
| GET /v1/workspaces/{workspace_id}/connector-installs | List connector installs |
| POST /v1/workspaces/{workspace_id}/connector-installs | Create connector install |
| PATCH /v1/workspaces/{workspace_id}/connector-installs/{id} | Update connector install |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |
| PATCH /v1/workspaces/{workspace_id}/connections/{id} | Update connection |
| GET /v1/workspaces/{workspace_id}/prompts | List prompts |
| POST /v1/workspaces/{workspace_id}/prompts | Create prompt |

**Related target entities:** embedded_sessions, workflows, connector_installs, connections, model_calls, ai_drafts, prompts.

**Feature groups covered** — 23.01, 23.04, 23.05, 23.08.

## Flow M23-F03 — Expose run visibility and revoke embedding

![Functional flow diagram and primary screen wireframe for Expose run visibility and revoke embedding](../assets/m23-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Run view | Open scoped execution list or approved manual trigger. | Validate embedded action and project scope; return permitted run projection. |
| 2. Runtime visibility | Inspect authorized node history/event updates. | Use persisted cursor and redacted payload, prevent full workspace admin access. |
| 3. Developer settings | Revoke session or rotate app credentials. | Invalidate affected access, record lifecycle event and stop new embedded actions. |
| 4. Host | Obtain fresh permitted session if needed. | Recheck host identity and grants before new token; retain historical audit. |

### Error and alternate path

- **Condition:** Lost event connection, revoked session or host integration error.
- **Recovery:** Refresh stored history if authorized; otherwise close embed with reauthentication state.

**Acceptance check.** Revocation blocks subsequent embedded actions and run visibility recovers after an allowed reconnect.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/embedded-apps | List embedded apps |
| POST /v1/workspaces/{workspace_id}/embedded-apps | Create embedded app |
| PATCH /v1/workspaces/{workspace_id}/embedded-apps/{id} | Update embedded app |
| GET /v1/workspaces/{workspace_id}/embedded-sessions | List embedded sessions |
| POST /v1/workspaces/{workspace_id}/embedded-sessions | Mint an embedded session |
| DELETE /v1/workspaces/{workspace_id}/embedded-sessions/{id} | Revoke embedded session |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |
| GET /v1/workspaces/{workspace_id}/run-events | List run events |

**Related target entities:** embedded_apps, embedded_sessions, runs, run_events.

**Interface details still to define.**

- audit-log has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 23.06.

## Rules, state and acceptance

- Session scope is bounded by app, tenant, member, origin, expiry and allowed operations. Host server credentials must never reach browser.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M23-F01 — Two host customers cannot read or act on each other's automation resources.
- [ ] M23-F02 — Embedded customer builds a valid workflow and authorizes only its own account.
- [ ] M23-F03 — Revocation blocks subsequent embedded actions and run visibility recovers after an allowed reconnect.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 26](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 02 Organizations & access, 03 Projects & governance, 04 Workflow authoring, 06 Connector registry & SDK, 07 Connections & secrets, 09 Runtime & dispatch, 13 AI gateway & generation, 22 Agency & embedded products.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
