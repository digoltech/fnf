# 18. Agency & white-label management

**Planned release:** R3  |  **Module priority:** Very High  |  **Feature groups:** 8

Enable agencies to deliver branded automation services while maintaining separate access, costs and reporting for each customer.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Agency owner, account manager, client admin, client member, finance |
| Entry point | Agency portfolio > Clients / Branding / Billing |
| Prerequisites | Agency account, consented client relationship, isolated client workspaces |
| Lifecycle | Link pending → Accepted → Setup → Operating → Suspended/Offboarded |
| Relevant sprint tasks | 5.11 prototype; R3 expansion |
| Current repository baseline | No agency features in starter. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [06. Credentials & security](./06-credentials-security.md), [07. Workflow templates & library](./07-workflow-templates-library.md), [08. Teams & workspaces](./08-teams-workspaces.md), [09. Analytics & reporting](./09-analytics-reporting.md), [19. Automation marketplace](./19-automation-marketplace.md), [23. Embedded automation SDK](./23-embedded-automation-sdk.md), [27. Industry automation solutions](./27-industry-automation-solutions.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

An agency operator enters Portfolio and creates a client relationship. The client consents in its own workspace, authorizes connections, and receives a branded portal. Agency staff deploy approved repeatable workflows, support clients and reconcile usage and pricing before reporting or invoices.

```mermaid
flowchart TD
    A["Open portfolio and invite client workspace owner"] --> B["Client authorizes relationship and local connections"]
    B --> C{"Relationship and workspace grants active?"}
    C -->|Yes| D["Apply verified branding and install approved client solution"]
    C -->|No| E["Resolve rejected invitation, entitlement or setup item"]
    E --> B
    D --> F["Monitor support, usage and draft commercial documents"]
    F --> G["Deliver client scoped report and reconcile lifecycle state"]
```

Client portfolio, branding and onboarding (18.01–18.03) establish consent and isolation. Repeatable delivery, support and reporting (18.04, 18.07, 18.08) use client-specific grants. Plans and profit reporting (18.05–18.06) reconcile provider/platform cost separately from client charges. Commercial issuance and lifecycle actions remain subject to agreed policy and authorization.

The grouped journeys below provide the screen wireframes and domain handoffs. Each feature is detailed separately after the feature coverage table.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [18.01 Client portfolio](#feature-18-01) | Monitor all clients from one dashboard with separate workspaces, usage totals, permissions and ownership. | High | M18-F01 |
| [18.02 Branding](#feature-18-02) | Configure the agency domain, logo, colors, login screen and branded notification emails. | High | M18-F01 |
| [18.03 Client onboarding](#feature-18-03) | Guide customers through setup and direct account authorization using a secure credential connection portal. | High | M18-F01 |
| [18.04 Repeatable delivery](#feature-18-04) | Install client-specific templates, duplicate sanitized workspaces and transfer workflows between clients with permission checks. | High | M18-F02 |
| [18.05 Plans & invoicing](#feature-18-05) | Set client subscriptions, usage prices, markups and invoice schedules. Keep provider cost separate from customer pricing. | High | M18-F03 |
| [18.06 Profit reporting](#feature-18-06) | Compare billed revenue against platform cost by client and highlight margin changes and overages. | High | M18-F03 |
| [18.07 Support operations](#feature-18-07) | Track tickets, assign staff and link each case to relevant workflows and redacted execution diagnostics. | Medium | M18-F02 |
| [18.08 Branded reporting](#feature-18-08) | Generate client-facing analytics reports and deliver monthly summaries automatically. | Medium | M18-F02 |

## Individual feature flows

<a id="feature-18-01"></a>

### Feature 18.01 — Client portfolio

**Purpose and scope.** Monitor all clients from one dashboard with separate workspaces, usage totals, permissions and ownership.

**Actor, entry and prerequisites.** Agency owner or account manager opens Portfolio > Clients. Active agency workspace, valid client relationship and scoped view grants required.

**Priority and parent journey.** High, M18-F01.

**User-side flow**

1. **Open portfolio and view client rows.** Display relationship state, permitted workspace names, assigned manager and scoped usage totals without crossing tenants.
2. **Filter by onboarding/active/restricted or manager, and choose client.** Query only allowed relationships; show setup progress, projects and effective permitted role.
3. **Open client dashboard or ownership settings.** Transition to target workspace only after fresh membership/relationship checks; show owner and permissions read-only unless authorized.
4. **Return to portfolio or initiate eligible invite/offboarding.** Record relationship action and history; refresh status for authorized row only.

```mermaid
flowchart TD
    A["Open agency client portfolio"] --> B["Filter and select scoped client row"]
    B --> C{"Relationship and target workspace access active?"}
    C -->|Yes| D["Open permitted client dashboard and ownership"]
    C -->|No| E["Show restricted or pending relationship state"]
    E --> B
    D --> F["Track lifecycle status and return to portfolio"]
```

**System behavior and state.** Portfolio relationship record links agency and target workspace with consent, role, manager and state. Every data query derives effective target grants independently, and revocation invalidates scope.

**Edge cases and recovery**

- Client revokes agency relationship. Remove target workspace links/usage data on refresh and deny stale deep link.
- Contact manager attempts to view another client's usage outside role scope. Server omits records and counts; access denied rather than revealing restricted values.

**Acceptance check.** Account manager accesses two assigned client workspaces separately, third restricted client remains hidden, and revoked workspace link cannot open.

<a id="feature-18-02"></a>

### Feature 18.02 — Branding

**Purpose and scope.** Configure the agency domain, logo, colors, login screen and branded notification emails.

**Actor, entry and prerequisites.** Agency administrator enters Client settings > Branding. Client-owned configuration grant, approved brand assets and domain ownership verification required.

**Priority and parent journey.** High, M18-F01.

**User-side flow**

1. **Choose client, colors, logo, login appearance and notification template.** Verify asset type/size and safe fields, preview branded portal and emails in target workspace.
2. **Enter custom domain and inspect verification steps.** Create pending domain challenge tied to client config; show verification instructions and current status.
3. **Complete ownership proof and review verified domain and branded email sender.** Verify domain binding and allowed sender before activation; pending branding can remain draft.
4. **Confirm publish and preview client portal.** Record branding version and apply only to target client's login/report/message surfaces; original fallback remains available.

```mermaid
flowchart TD
    A["Configure client brand and portal preview"] --> B["Request domain ownership and email sender verification"]
    B --> C{"Assets and domain verified?"}
    C -->|Yes| D["Publish scoped branding version"]
    C -->|No| E["Keep pending and correct asset domain or sender"]
    E --> B
    D --> F["Open branded portal and verify affected surfaces"]
```

**System behavior and state.** Proposed branding entity references client workspace, asset refs, domain challenge state and immutable published config. Domain routing and sender authorization are checked server-side.

**Edge cases and recovery**

- Domain belongs to another tenant or proof fails. Keep pending domain inactive and preserve current portal URL.
- Logo file unsupported or email sender not authorized. Reject unsafe asset or hold sender activation while showing safe preview.

**Acceptance check.** Two clients use distinct verified domains and colors; invalid domain cannot serve branded login and one client's assets never affect another.

<a id="feature-18-03"></a>

### Feature 18.03 — Client onboarding

**Purpose and scope.** Guide customers through setup and direct account authorization using a secure credential connection portal.

**Actor, entry and prerequisites.** Agency account manager opens Portfolio > Invite client; invited client owner later enters secure setup portal. Valid target workspace and consented relationship required.

**Priority and parent journey.** High, M18-F01.

**User-side flow**

1. **Create client invitation with target workspace and bounded role.** Generate short-lived scoped invitation and pending relationship row without credential access.
2. **Client opens invitation, authenticates and reviews agency access scope.** Identity and expiry checks display what agency sees/does, and accept/decline decision is recorded.
3. **Client owner chooses approved apps to authorize in connection portal.** Consent/callback verifies local workspace and scopes; encrypted credentials stay client-owned and only statuses visible to agency.
4. **Review setup checklist, test allowed connections and mark ready.** Activate eligible scoped relationship only after consent and required setup; unresolved items stay pending.

```mermaid
flowchart TD
    A["Create scoped client invitation"] --> B["Client authenticates reviews access and connects own accounts"]
    B --> C{"Identity consent and connection setup valid?"}
    C -->|Yes| D["Activate permitted client relationship"]
    C -->|No| E["Show expired declined or incomplete setup"]
    E --> B
    D --> F["Display client checklist and authorized dashboard"]
```

**System behavior and state.** Persist relationship consent, invitation nonce/expiry, target membership and scoped connection refs. Onboarding callbacks and activation enforce exact workspace and actor; declines/revocation remove access.

**Edge cases and recovery**

- Forwarded or expired invitation opened by wrong actor. Reject without membership grant and allow authorized owner to request new invite.
- OAuth callback targets wrong workspace or requested scope refused. Do not attach token; show client-local reconnect step without revealing secret to agency.

**Acceptance check.** Client accepts access scope and connects own CRM; agency sees connection status and permitted workspace links but no credential secret.

<a id="feature-18-04"></a>

### Feature 18.04 — Repeatable delivery

**Purpose and scope.** Install client-specific templates, duplicate sanitized workspaces and transfer workflows between clients with permission checks.

**Actor, entry and prerequisites.** Agency delivery operator enters Client workspace > Install solution or authorized workspace copy panel. Approved sanitized template/revision and source/target grants required.

**Priority and parent journey.** High, M18-F02.

**User-side flow**

1. **Select template or transferable workflow and target client project.** Preview source revision, required connectors, permission manifest and data/credential exclusions.
2. **Inspect sanitized install/copy plan and resolve incompatible dependencies.** Map new resource IDs in target and mark required local connections, variables and permissions without copying secrets or run history.
3. **Confirm install with both required grants.** Persist idempotent install plan and create local drafts/pinned dependencies, recording source provenance.
4. **Guide client to bind own connections and run isolated tests.** Show setup/validation result and leave activation gated by target client review policy.

```mermaid
flowchart TD
    A["Select sanctioned solution and target client"] --> B["Preview sanitized copy and dependency mapping"]
    B --> C{"Source and target grants plus compatibility valid?"}
    C -->|Yes| D["Create target scoped drafts and installation"]
    C -->|No| E["Fix grants dependency or sanitize blocked data"]
    E --> B
    D --> F["Bind local accounts and test before activation"]
```

**System behavior and state.** Proposed clone/install manifests store source digest, sanitized dependency plan, target mappings and idempotency key. Cross-workspace authorization checked independently at read/write and client activation remains isolated.

**Edge cases and recovery**

- Workflow references source-only credential or customer data. Remove and require target-local binding; no private source record transferred.
- Concurrent retry copies same install. Deduplicate plan ID, surface existing install or partial recovery state rather than cloning duplicates.

**Acceptance check.** Install approved template into two clients, producing distinct drafts/IDs and requiring their own connections, with denied cross-client transfer blocked.

<a id="feature-18-05"></a>

### Feature 18.05 — Plans & invoicing

**Purpose and scope.** Set client subscriptions, usage prices, markups and invoice schedules. Keep provider cost separate from customer pricing.

**Actor, entry and prerequisites.** Agency billing admin opens Client > Plan & invoicing. Authorized commercial relationship, agreed price currency/effective dates and approved billing integration required.

**Priority and parent journey.** High, M18-F03.

**User-side flow**

1. **Choose client plan, usage rate, markup and invoice schedule.** Validate pricing units, currency and effective interval against commercial policy; show draft rate version and separate provider cost field.
2. **Inspect usage reconciliation for period.** Show logical billable events, retries/credits and platform/provider cost evidence separately; flag unresolved usage.
3. **Review draft invoice lines and adjustments.** Snapshot applicable rates, quantity, tax/credit policy and rounding; preview total and record unresolved discrepancies.
4. **Authorize issue using approved sandbox or configured provider.** Create one invoice by client/period/rate version, store provider status and prevent duplicate issuance; show issued, pending or failed.

```mermaid
flowchart TD
    A["Set authorized client pricing and schedule"] --> B["Reconcile usage and preview invoice line snapshots"]
    B --> C{"Rates, usage and issue approval valid?"}
    C -->|Yes| D["Issue authorized invoice once"]
    C -->|No| E["Hold discrepancy, missing terms or unapproved issue"]
    E --> B
    D --> F["Show provider receipt and invoice history"]
```

**System behavior and state.** Commercial contracts require approval. Proposed client rate, usage reconciliation and invoices store immutable price/quantity snapshots, effective intervals and unique issue keys; confirmed provider outcome controls state.

**Edge cases and recovery**

- Rate changes mid-billing period. Split lines by effective price version, preserve existing invoice snapshot and require review of adjustment.
- Billing provider response times out after issue. Mark uncertain/pending and reconcile by invoice key before retry, with no duplicate invoice.

**Acceptance check.** A client bill uses agreed markup and logical usage quantity, preserves separate provider cost and one issued invoice despite callback retries.

<a id="feature-18-06"></a>

### Feature 18.06 — Profit reporting

**Purpose and scope.** Compare billed revenue against platform cost by client and highlight margin changes and overages.

**Actor, entry and prerequisites.** Agency owner/finance manager opens Portfolio > Profit dashboard with authorized client billing/usage and cost grants.

**Priority and parent journey.** High, M18-F03.

**User-side flow**

1. **Choose period, client scope and currency view.** Show billed/collected totals, billed usage, actual provider/platform costs and margin definitions, separating unpaid or estimates.
2. **Drill to customer invoice, usage and corresponding cost evidence.** Reconcile matching logical events, retries, credits and fees with line references; unknown cost flagged.
3. **Compare clients/periods and inspect overage or margin deviation.** Show price version differences, currency basis and exception list without cross-client disclosure.
4. **Record review/export scoped report or route discrepancy to billing case.** Save snapshot with definitions and source records; unresolved cost remains labeled and not treated as zero.

```mermaid
flowchart TD
    A["Select client scope and financial period"] --> B["Reconcile revenue and provider costs"]
    B --> C{"Amounts comparable and evidence complete?"}
    C -->|Yes| D["Display calculated margin and overages"]
    C -->|No| E["Flag missing currency cost or disputed line"]
    E --> B
    D --> F["Store authorized report and reconciliation issues"]
```

**System behavior and state.** Profit aggregation references immutable invoice/rate snapshots and authorized usage/cost ledger events. Document currency and margin formula, estimates and reconciliation gaps separately.

**Edge cases and recovery**

- Provider cost arrives late. Mark preliminary/incomplete margin; reconcile when cost posts instead of claiming final profit.
- Mixed currencies lack approved conversion basis. Separate totals by currency and prevent meaningless aggregate margin.

**Acceptance check.** Two clients with reconciled invoices show correct revenue minus attributable costs; disputed cost or unpaid status remains distinguishable and drill-down scoped.

<a id="feature-18-07"></a>

### Feature 18.07 — Support operations

**Purpose and scope.** Track tickets, assign staff and link each case to relevant workflows and redacted execution diagnostics.

**Actor, entry and prerequisites.** Agency support staff enters target-client Support > Tickets or Portfolio incident detail. Active client support grant and allowed diagnostic visibility required.

**Priority and parent journey.** Medium, M18-F02.

**User-side flow**

1. **Create ticket from issue or linked workflow/run.** Verify relationship and link client-scoped incident, severity and redacted diagnostic references.
2. **Assign eligible staff member and set priority/status.** Validate support role and permitted client access; record assignment and history.
3. **Inspect linked run failure and request client evidence or propose fix.** Display redacted logs only, enforce object permissions and request authorized access if needed; do not modify workflow without separate approval.
4. **Resolve, escalate or reopen ticket with outcome.** Store support actions, owner and decision history, attach authorized diagnostics and notify permitted recipients.

```mermaid
flowchart TD
    A["Open scoped client support case"] --> B["Link workflow run and assign eligible staff"]
    B --> C{"Staff and diagnostic data access authorized?"}
    C -->|Yes| D["Investigate and record authorized resolution"]
    C -->|No| E["Request scoped access or escalate to client owner"]
    E --> B
    D --> F["Close or reopen ticket with audit history"]
```

**System behavior and state.** Support case references client relationship, workflow/run refs, scoped evidence, assignee, state/history. Proposed case mutations enforce current client grant and retain audit events.

**Edge cases and recovery**

- Support agent assigned to wrong client. Reject assignment and keep case visible only to permitted staff.
- Run logs include secrets or revoked artifact access. Redact/withhold diagnostic data; prompt client for scoped evidence rather than exposing raw logs.

**Acceptance check.** Client incident creates ticket linked to redacted run, eligible agent resolves it, and unauthorized staff cannot inspect case or diagnostics.

<a id="feature-18-08"></a>

### Feature 18.08 — Branded reporting

**Purpose and scope.** Generate client-facing analytics reports and deliver monthly summaries automatically.

**Actor, entry and prerequisites.** Agency reporting operator enters Client workspace > Reports. Client analytics read grants, reviewed branding and authorized recipient list required.

**Priority and parent journey.** Medium, M18-F02.

**User-side flow**

1. **Choose monthly or custom report period and permitted metrics.** Preview scoped usage/completion/analytics with definitions, snapshot and unknown data flags.
2. **Select client's published branding and verify recipient list/channel.** Render branded preview using target workspace assets and mask fields excluded by reporting policy.
3. **Schedule monthly delivery or confirm approved one-time send.** Validate recipient grant, template version and report scope; store unique schedule/delivery identity.
4. **Inspect generated report and actual delivery outcome.** Show artifact and recipient status under client permissions, with explicit retry or correction scope.

```mermaid
flowchart TD
    A["Set client report scope and period"] --> B["Preview branded report and approved recipients"]
    B --> C{"Data brand and recipients authorized?"}
    C -->|Yes| D["Generate scoped report and schedule delivery"]
    C -->|No| E["Resolve incomplete data or denied recipient"]
    E --> B
    D --> F["Record delivery receipt and next schedule"]
```

**System behavior and state.** Snapshot report period, query scope, metric definitions and branding version. Store artifact access and logical delivery IDs; check recipient current permission at send and reconcile provider receipt.

**Edge cases and recovery**

- Selected recipient left client workspace. Recheck at delivery and suppress unauthorized recipient rather than send stale report.
- Brand asset or source analytics missing. Show fallback/unknown state for permitted preview and require review before delivery according to policy.

**Acceptance check.** Scheduled monthly report contains only that client's scoped data and branding, delivers once to authorized recipient and reports failed delivery separately.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M18-F01 — Onboard client and brand portal

![Functional flow diagram and primary screen wireframe for Onboard client and brand portal](../assets/m18-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Portfolio | Create client link or invite client owner. | Create pending relationship, target workspace and separate scoped onboarding invitation. |
| 2. Client onboarding | Client accepts link and connects own accounts. | Verify client identity and consent, provision local membership and credential grants without revealing secrets to agency. |
| 3. Branding | Upload approved assets and set brand, language/domain candidate. | Validate asset and domain ownership workflow; store branded configuration protected by client scope. |
| 4. Portfolio | Inspect setup checklist and client dashboard. | Show allowed project links, status and missing setup without crossing client records. |

### Error and alternate path

- **Condition:** Client declines link or domain verification fails.
- **Recovery:** Keep link pending/rejected or default brand; avoid activation for unaccepted relationship.

**Acceptance check.** Two clients have distinct workspaces, branding and credentials; client sees only own permitted resources.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/agency-clients | List agency clients |
| POST /v1/workspaces/{workspace_id}/agency-clients | Create agency client |
| GET /v1/workspaces | List workspaces |
| POST /v1/workspaces | Create workspace |
| PATCH /v1/workspaces/{id} | Update workspace |
| GET /v1/workspaces/{workspace_id}/branding | List branding profile |
| POST /v1/workspaces/{workspace_id}/branding | Create branding profile |
| PATCH /v1/workspaces/{workspace_id}/branding/{id} | Update branding profile |
| GET /v1/workspaces/{workspace_id}/memberships | List memberships |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |
| PATCH /v1/workspaces/{workspace_id}/connections/{id} | Update connection |

**Related target entities:** agency_clients, workspaces, branding, memberships, connections.

**Feature groups covered** — 18.01, 18.02, 18.03.

## Flow M18-F02 — Deliver repeatable customer solutions and support

![Functional flow diagram and primary screen wireframe for Deliver repeatable customer solutions and support](../assets/m18-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Client delivery | Select sanctioned template and target workspace. | Verify relationship and project grant, create sanitized install plan with new IDs. |
| 2. Setup | Guide client owner to connect and test resources. | Check local accounts and test evidence; keep activation gated through client policy. |
| 3. Support | Create case from client incident and assign agent. | Scope case/access to the client's grants; link run and redacted evidence. |
| 4. Reports | Generate branded report and let authorized client inspect. | Apply client branding and scoped usage filter; record recipient and delivery status. |

### Error and alternate path

- **Condition:** Agency staff lacks client permission or content contains cross-client data.
- **Recovery:** Deny access and trim report to permitted scope; request client-local authorization.

**Acceptance check.** An agency installs same bundle for two clients, and support/report data remains separated.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/agency-clients | List agency clients |
| POST /v1/workspaces/{workspace_id}/agency-clients | Create agency client |
| GET /v1/workspaces/{workspace_id}/bundles | List bundles |
| POST /v1/workspaces/{workspace_id}/bundles | Create bundle |
| PATCH /v1/workspaces/{workspace_id}/bundles/{id} | Update bundle |
| POST /v1/workspaces/{workspace_id}/bundles/{id}/install | Install a bundle |
| GET /v1/workspaces/{workspace_id}/template-installs | List template installs |
| POST /v1/workspaces/{workspace_id}/template-installs | Install a template |
| GET /v1/workspaces/{workspace_id}/audit-log | List audit log |

**Related target entities:** agency_clients, bundles, template_installs, audit_log.

**Interface details still to define.**

- incidents has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 18.04, 18.07, 18.08.

## Flow M18-F03 — Client prices and profitability

![Functional flow diagram and primary screen wireframe for Client prices and profitability](../assets/m18-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Plans | Configure allowed plan, price and markup for client. | Validate commercial policy, currency, effective dates and rate version. |
| 2. Usage reconciliation | Review client usage and provider/platform costs. | Deduplicate logical usage, distinguish attempts, reconcile period totals to client workspace. |
| 3. Preview invoice | Review line items and adjustments. | Generate draft immutable-price line snapshots with evidence; require authorized issue/sandbox step. |
| 4. Profit report | Compare revenue and actual costs, inspect unpaid/suspended status. | Calculate transparently and route authorized lifecycle controls and billing disputes. |

### Error and alternate path

- **Condition:** Usage reconciliation mismatch, unknown price or payment uncertain.
- **Recovery:** Hold invoice/adjustment and reconcile transaction state with evidence.

**Acceptance check.** Client invoices reflect only its usage and effective prices; no cross-client billing leakage.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/client-rates | List client rates |
| POST /v1/workspaces/{workspace_id}/client-rates | Create client rate |
| GET /v1/workspaces/{workspace_id}/subscriptions | List subscriptions |
| POST /v1/workspaces/{workspace_id}/subscriptions | Create subscription |
| GET /v1/workspaces/{workspace_id}/invoices | List invoices |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |
| GET /v1/workspaces/{workspace_id}/agency-clients | List agency clients |
| POST /v1/workspaces/{workspace_id}/agency-clients | Create agency client |

**Related target entities:** client_rates, subscriptions, invoices, usage_ledger, agency_clients.

**Feature groups covered** — 18.05, 18.06.

## Rules, state and acceptance

- Agency relationship provides explicit cross-workspace grants, never broad implicit tenant access. Branding, resale billing and domains need R3 implementation.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M18-F01 — Two clients have distinct workspaces, branding and credentials; client sees only own permitted resources.
- [ ] M18-F02 — An agency installs same bundle for two clients, and support/report data remains separated.
- [ ] M18-F03 — Client invoices reflect only its usage and effective prices; no cross-client billing leakage.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 21](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 02 Organizations & access, 03 Projects & governance, 07 Connections & secrets, 17 Subscriptions & invoices, 18 Metering, analytics & audit, 19 Templates & sector bundles, 22 Agency & embedded products.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
