# 17. AI digital employees

**Planned release:** R2  |  **Module priority:** High  |  **Feature groups:** 9

Offer guided configuration for recurring job responsibilities. Each role has an accountable human manager, bounded access and a handoff policy.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Business manager, role supervisor, agent builder, operator |
| Entry point | Workspace > Digital Employees > Hire/setup |
| Prerequisites | Agent foundation, approved tools, named manager and limits |
| Lifecycle | Role draft → Setup → Evaluated → Active → Escalated/Paused → Reviewed |
| Relevant sprint tasks | 5.10; R2 role pilots |
| Current repository baseline | No digital employee resource in starter or dedicated target API; proposal uses agent foundation. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [09. Analytics & reporting](./09-analytics-reporting.md), [10. AI agents](./10-ai-agents.md), [14. Human tasks & approvals](./14-human-tasks-approvals.md), [16. Document intelligence & automation](./16-document-intelligence-automation.md), [22. Omnichannel communication](./22-omnichannel-communication.md), [25. AI cost & model management](./25-ai-cost-model-management.md), [27. Industry automation solutions](./27-industry-automation-solutions.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

A department manager enters Digital employees, selects a role, configures permitted duties, tools, knowledge and controls, and tests the candidate before activation. Each assignment is scoped to the approved role and gated where human decisions are required.

```mermaid
flowchart TD
    A["Create employee role and assign accountable manager"] --> B["Configure tools, knowledge, hours, budget and limits"]
    B --> C{"Evaluation and approval policy pass?"}
    C -->|Yes| D["Activate approved role and assign permitted work"]
    C -->|No| E["Fix policy, capability or evaluation failure"]
    E --> B
    D --> F["Review proposed action and any human gate"]
    F --> G["Reconcile outcome and inspect performance or re-evaluate"]
```

Role setup, tools and manager controls (17.01–17.03) define a versioned digital employee. Workflows for sales/service, HR, finance, marketing and hospitality (17.05–17.09) create scoped tasks and hand off sensitive actions to human approval. Performance (17.04) uses confirmed outcomes and costs, not merely generated text, while changes require revised policy/evaluation.

The grouped journeys below provide the screen wireframes and domain handoffs. Each feature is detailed separately after the feature coverage table.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [17.01 Role setup](#feature-17-01) | Choose a role, name, job description, responsibilities and working hours. Preview the tasks the assistant can perform. | High | M17-F01 |
| [17.02 Tools & knowledge](#feature-17-02) | Select applications, documents, languages and communication channels. Grant permissions individually for every role. | High | M17-F01 |
| [17.03 Manager controls](#feature-17-03) | Set daily and monthly budgets, approval rules and escalation thresholds. Log task history, outcomes and manager decisions. | High | M17-F01 |
| [17.04 Performance](#feature-17-04) | Issue a daily work report and compare completion, correction and escalation rates against the expected standard. | High | M17-F03 |
| [17.05 Sales & service](#feature-17-05) | Qualify leads, schedule follow-ups, update the CRM, answer common questions, open tickets and escalate exceptions. | High | M17-F02 |
| [17.06 HR & recruitment](#feature-17-06) | Collect onboarding documents, organize résumés and coordinate interviews. Keep candidate decisions with the hiring team. | High | M17-F02 |
| [17.07 Finance & operations](#feature-17-07) | Extract invoices, suggest reconciliation matches, send approved reminders and report overdue work. | Medium | M17-F02 |
| [17.08 Marketing & scheduling](#feature-17-08) | Prepare campaigns, summarize performance, arrange meetings and organize authorized email and reminders. | Medium | M17-F02 |
| [17.09 Hospitality roles](#feature-17-09) | Handle hotel availability and booking enquiries, restaurant reservations, order questions and feedback. | Medium | M17-F02 |

## Individual feature flows

<a id="feature-17-01"></a>

### Feature 17.01 — Role setup

**Purpose and scope.** Choose a role, name, job description, responsibilities and working hours. Preview the tasks the assistant can perform.

**Actor, entry and prerequisites.** Manager enters Digital employees > Role catalog. Accountable supervisor membership, authorized project and supported role type required.

**Priority and parent journey.** High, M17-F01.

**User-side flow**

1. **Choose role, name, department and manager.** Role editor generates a draft profile and binds it to project/supervisor scope.
2. **Write job description, responsibilities, expected outcomes and working hours/timezone.** Validate supported duties and display task preview with proposed limits.
3. **Inspect preview, remove out-of-scope work and choose sample scenarios.** Mark unsupported capabilities, display evaluation plan and block ready status until resolved.
4. **Save role draft and send to tool/control setup.** Store versioned configuration and open remaining setup, with activation unavailable until evaluation and approval.

```mermaid
flowchart TD
    A["Choose role and accountable manager"] --> B["Define responsibilities, hours and outcome targets"]
    B --> C{"Role duties scoped and supported?"}
    C -->|Yes| D["Save versioned role draft for configuration"]
    C -->|No| E["Correct unsupported duty or missing supervisor"]
    E --> B
    D --> F["Preview eligible task types and evaluation"]
```

**System behavior and state.** Role draft references project, manager, duty map and expected outcome settings. Human-approved activation pins immutable role version and policy; changes create candidate revision.

**Edge cases and recovery**

- Manager lacks current department/project membership. Block role binding and request an eligible accountable supervisor.
- Description includes actions beyond allowed role scope. Surface unsupported tasks and require removal or an approved new tool/authorization.

**Acceptance check.** A manager creates sales role with named supervisor, working hours and allowed duties; role remains draft until tools, controls and evaluation complete.

<a id="feature-17-02"></a>

### Feature 17.02 — Tools & knowledge

**Purpose and scope.** Select applications, documents, languages and communication channels. Grant permissions individually for every role.

**Actor, entry and prerequisites.** Role manager opens Role setup > Tools & knowledge on an editable role draft. Existing app connections/data collections, consented channels, and permission to grant scoped actions required.

**Priority and parent journey.** High, M17-F01.

**User-side flow**

1. **Choose apps and individual read/write actions.** Tool picker displays effective permission scope, connection status, cost and risky action indicators.
2. **Select permitted document collections, supported languages and communication channels.** Preview reachable scoped sources and channel policy; unresolved grants block readiness.
3. **Review tool-grant manifest and test role using representative permitted/denied requests.** Simulator verifies accessible actions and reports blocked unauthorized operation without real effect.
4. **Save grants against role version and submit setup.** Reference only scoped connection and collection IDs, not credential values, and preserve previous version's grant history.

```mermaid
flowchart TD
    A["Select role-specific tools and sources"] --> B["Review grant manifest and denied-action simulation"]
    B --> C{"Every requested capability explicitly permitted?"}
    C -->|Yes| D["Save scoped tools and knowledge contract"]
    C -->|No| E["Remove denied access or request authorized permission"]
    E --> B
    D --> F["Test role with pinned tool permissions"]
```

**System behavior and state.** Effective action permissions derive from role version intersected with workspace, supervisor/project and connection grants. Tool execution rechecks current authorization and logs denied action safely.

**Edge cases and recovery**

- App connection expires during setup. Show disconnected capability and keep actions unavailable until authorized reconnection.
- Knowledge document or channel permission revoked during work. Recheck at access/effect, deny affected task and notify manager with no leaked content.

**Acceptance check.** A role can read chosen CRM fields and approved document source but cannot send email or access another collection without individual grant.

<a id="feature-17-03"></a>

### Feature 17.03 — Manager controls

**Purpose and scope.** Set daily and monthly budgets, approval rules and escalation thresholds. Log task history, outcomes and manager decisions.

**Actor, entry and prerequisites.** Accountable manager opens Role > Controls. Approved role draft, budget currency/time window and eligible approver required.

**Priority and parent journey.** High, M17-F01.

**User-side flow**

1. **Set daily/monthly cost budget, operating hours, approval actions and escalation thresholds.** UI previews budget counters and explicit allow/gate/deny outcome per duty.
2. **Choose eligible approvers and manager response rules.** Validate assignment and threshold constraints, show unresolved policy before activation.
3. **Run scenarios for budget exhaustion, gated write and missed response.** Simulate blocked and waiting transitions; no external action executes until durable approval.
4. **Save and approve controls; inspect live status after activation.** Pin policy revision, reserve spend under budget and record task/decision/outcome history and pause control.

```mermaid
flowchart TD
    A["Define budget and gated actions"] --> B["Simulate threshold and approval scenarios"]
    B --> C{"Control policy and approvers valid?"}
    C -->|Yes| D["Activate versioned controls and enforce spend"]
    C -->|No| E["Correct missing policy or failed evaluation"]
    E --> B
    D --> F["Monitor audit history and escalate exceptions"]
```

**System behavior and state.** Persist budget reservations/actual attributable cost, pinned approval and escalation policy, action status and manager decision IDs. Recheck limits at effect time and reconcile uncertain external results.

**Edge cases and recovery**

- Concurrent tasks would exceed daily budget. Atomically reserve remaining amount, block excess task and show required manager action.
- Required approval is stale, denied or timed out. Keep action held or cancel according to policy; do not execute after expiry.

**Acceptance check.** A role exceeds configured cap and is blocked pending authorized adjustment; gated write executes only after identity-bound current approval and logs outcome.

<a id="feature-17-04"></a>

### Feature 17.04 — Performance

**Purpose and scope.** Issue a daily work report and compare completion, correction and escalation rates against the expected standard.

**Actor, entry and prerequisites.** Manager enters Role dashboard > Performance with role history, approved targets and permission to aggregate outcomes/costs.

**Priority and parent journey.** High, M17-F03.

**User-side flow**

1. **Choose role, period and report cohort.** Display task counts, confirmed outcomes, corrections, escalation and actual versus estimated costs with definitions.
2. **Inspect daily report and compare with expected standard.** Calculate completion/correction/escalation rates from matched outcomes and surface variance, no-data or incomplete-period labels.
3. **Drill into failed, corrected or escalated task.** Link authorized run, tool result and manager decision evidence, redacting sensitive data.
4. **Approve follow-up action or propose role change.** Store manager feedback and route behavioral change to new role version/evaluation, leaving prior performance history intact.

```mermaid
flowchart TD
    A["Select employee version and reporting period"] --> B["Compare confirmed outcomes with targets"]
    B --> C{"Evidence and metrics sufficiently complete?"}
    C -->|Yes| D["Review performance and record feedback"]
    C -->|No| E["Mark incomplete report or reconcile disputed outcome"]
    E --> B
    D --> F["Propose improvement and re-evaluate role version"]
```

**System behavior and state.** Aggregate unique task outcomes, confirmed effect IDs, corrections and escalation events with role versions and measured costs. Report snapshot stores definition and scope; role updates never rewrite history.

**Edge cases and recovery**

- A generated response marked complete had an unconfirmed external effect. Count separately as unresolved, not confirmed success.
- A manager changes expected targets mid-period. Distinguish historical standard/role versions and show comparison basis.

**Acceptance check.** Daily report distinguishes confirmed completions, corrections and escalations, drills to actual evidence, and compares against pinned targets.

<a id="feature-17-05"></a>

### Feature 17.05 — Sales & service

**Purpose and scope.** Qualify leads, schedule follow-ups, update the CRM, answer common questions, open tickets and escalate exceptions.

**Actor, entry and prerequisites.** Sales/service manager assigns permitted task from Role dashboard > Work queue. Active evaluated role and scoped CRM, knowledge, ticket and communication grants required.

**Priority and parent journey.** High, M17-F02.

**User-side flow**

1. **Select inbound lead, follow-up or customer enquiry and enter approved contact context.** Instantiate scoped run, retrieve permitted CRM fields and knowledge and show proposed qualification/answer.
2. **Inspect proposed CRM or ticket update, schedule or reply with cost and requested actions.** Check data completeness, consent/channel policy, duplicate records and gated write rules.
3. **Approve gated action or route unclear enquiry to human service agent.** Durable approval validates exact action; rejected/ambiguous request remains unresolved rather than sending automatically.
4. **Review confirmed effect and next task.** Record actual CRM/ticket receipt, message delivery state or scheduled follow-up and escalation linkage.

```mermaid
flowchart TD
    A["Assign lead or service enquiry"] --> B["Prepare qualified response and proposed actions"]
    B --> C{"Data, consent and approval sufficient?"}
    C -->|Yes| D["Execute approved CRM ticket or communication action"]
    C -->|No| E["Hold enquiry and route human review"]
    E --> B
    D --> F["Record confirmed result and follow up"]
```

**System behavior and state.** Run pins role version and lead/customer refs; actions use approved tool permissions, stable operation keys and actual provider response. Consent and human gate are checked at send/update.

**Edge cases and recovery**

- Duplicate lead or existing ticket matching same business key. Show existing record and require permitted update/merge decision instead of duplicate creation.
- Customer asks an unsupported or sensitive question. Show unresolved draft and route to human agent, without unapproved claim or send.

**Acceptance check.** Role qualifies lead, proposes follow-up and CRM update, requires configured approval, and records one verified external update or human handoff.

<a id="feature-17-06"></a>

### Feature 17.06 — HR & recruitment

**Purpose and scope.** Collect onboarding documents, organize résumés and coordinate interviews. Keep candidate decisions with the hiring team.

**Actor, entry and prerequisites.** HR manager assigns onboarding, résumé organization or interview coordination in role work queue. Active approved HR role and restricted candidate-document/calendar permissions required.

**Priority and parent journey.** High, M17-F02.

**User-side flow**

1. **Select candidate or new hire and authorized task type.** Load only permitted records and allowed document requirements, with checklist and source links.
2. **Inspect missing onboarding documents, extracted résumé fields or proposed interview schedule.** Validate source evidence and calendar availability; show uncertainty and avoid automated final hiring judgment.
3. **HR reviewer approves message/calendar invitation or corrects records.** Capture exact payload and decision; human hiring team retains candidate selection responsibility.
4. **Confirm receipt, document status or interview result.** Record scheduling/delivery outcome, missing items and manager escalation with restricted data visibility.

```mermaid
flowchart TD
    A["Assign permitted HR coordination task"] --> B["Review documents and calendar proposal"]
    B --> C{"Human decision and required evidence available?"}
    C -->|Yes| D["Send approved request or book authorized interview"]
    C -->|No| E["Hold missing evidence or route hiring team"]
    E --> B
    D --> F["Record confirmed task outcome for HR"]
```

**System behavior and state.** Use scoped candidate refs and source evidence, safe extraction review and exact approval payload. Calendar actions deduplicate invitation keys and records remain access-controlled.

**Edge cases and recovery**

- Résumé includes unintended sensitive data or inaccurate extraction. Mask irrelevant fields and route correction to authorized reviewer.
- Calendar slot changes or candidate record is duplicate. Recheck availability/identity before sending and ask HR to reschedule or resolve.

**Acceptance check.** Role organizes authorized candidate files and proposes interview; hiring team approves scheduling, and no automated hire/reject decision occurs.

<a id="feature-17-07"></a>

### Feature 17.07 — Finance & operations

**Purpose and scope.** Extract invoices, suggest reconciliation matches, send approved reminders and report overdue work.

**Actor, entry and prerequisites.** Finance/operations manager assigns invoice extraction, reconciliation suggestion or overdue reminder. Approved role, relevant accounting/document scopes and human review policy required.

**Priority and parent journey.** Medium, M17-F02.

**User-side flow**

1. **Choose invoice, transaction subset or overdue work item.** Load authorized source docs and transaction metadata with provenance and cost estimate.
2. **Inspect parsed fields and suggested reconciliation matches or reminder draft.** Validate amount/currency/date and show confidence or discrepancies, without unapproved booking.
3. **Approve exact proposed match or reminder, or send exception to responsible reviewer.** Hold financial/customer-facing effect until durable authorized decision is stored.
4. **Review external receipt or reconciliation status.** Record actual effect, unresolved mismatch and follow-up for finance manager.

```mermaid
flowchart TD
    A["Assign invoice or overdue finance task"] --> B["Extract fields and propose match or reminder"]
    B --> C{"Human review and matching evidence sufficient?"}
    C -->|Yes| D["Execute approved match or authorized reminder"]
    C -->|No| E["Hold ambiguous amount or route exception"]
    E --> B
    D --> F["Record verified outcome and overdue report"]
```

**System behavior and state.** Role uses permission-scoped docs/transactions and pins exact proposed payload for review. Financial effect identities and provider confirmations reconcile once; uncertainty remains held.

**Edge cases and recovery**

- One payment could match multiple invoices or currencies mismatch. Present candidates and require finance reviewer to resolve; no auto-post.
- A reminder would duplicate one already sent or account is disputed. Recheck operation identity and dispute policy before sending.

**Acceptance check.** Role suggests invoice reconciliation and flags ambiguous match, sends one authorized reminder only after approval and records verified receipt.

<a id="feature-17-08"></a>

### Feature 17.08 — Marketing & scheduling

**Purpose and scope.** Prepare campaigns, summarize performance, arrange meetings and organize authorized email and reminders.

**Actor, entry and prerequisites.** Marketing or scheduling manager assigns campaign prep, performance summary, meeting or email organization task. Active role and allowed campaign/analytics/calendar/mail scopes required.

**Priority and parent journey.** Medium, M17-F02.

**User-side flow**

1. **Choose campaign objective, date range or meeting criteria.** Retrieve authorized performance data, campaign assets or availability and show context/source gaps.
2. **Inspect drafted campaign, metric summary or invitation/reminder with proposed recipients and schedule.** Validate metric scope, consent, channel rules and scheduling conflicts; display cost and action plan.
3. **Approve send/schedule or revise recipients/content.** Require current authorization for customer-facing action and record exact approved payload, leaving generated draft unsent until gate passes.
4. **Review actual sent or calendar outcome and follow-up.** Record provider acknowledgement, status and unresolved issues; update manager report based on confirmed actions.

```mermaid
flowchart TD
    A["Assign campaign summary or meeting request"] --> B["Draft content and inspect audience or schedule"]
    B --> C{"Recipients consent schedule and approval valid?"}
    C -->|Yes| D["Send or schedule approved action"]
    C -->|No| E["Correct unsafe content conflict or audience"]
    E --> B
    D --> F["Record provider outcome and follow up"]
```

**System behavior and state.** Pin source metrics and proposed artifact version; action checks current channel consent, scope, schedule and gate. Use logical IDs to reconcile messages and calendar events.

**Edge cases and recovery**

- Analytics missing data or selected date range partial. Label incomplete metrics and ask owner for verified source rather than inventing rates.
- Recipient opt-out or meeting availability changes before action. Recheck, block or ask for schedule correction; don't send stale draft.

**Acceptance check.** Role prepares campaign summary/schedule, manager approves permitted recipients, and actual delivery/meeting state reflects provider outcome.

<a id="feature-17-09"></a>

### Feature 17.09 — Hospitality roles

**Purpose and scope.** Handle hotel availability and booking enquiries, restaurant reservations, order questions and feedback.

**Actor, entry and prerequisites.** Hospitality supervisor assigns hotel enquiry, restaurant reservation, order question or feedback from allowed queue. Active role and scoped availability/order/customer systems required.

**Priority and parent journey.** Medium, M17-F02.

**User-side flow**

1. **Choose enquiry or reservation and validate requested time/party/guest context.** Retrieve current availability, order status or approved FAQ and display source timestamp.
2. **Inspect proposed response, booking choice or escalation.** Validate capacity, pricing/availability freshness, cancellation policy and customer consent; show alternatives when unavailable.
3. **Approve required booking/change or reply; escalate exceptions to staff.** Check latest inventory and exact approved action before mutation; hold uncertain effect for reconciliation.
4. **Review booking/order receipt or sent reply and follow-up.** Store verified external identity/status and hand unresolved complaint or exception to supervisor.

```mermaid
flowchart TD
    A["Assign hospitality enquiry or reservation"] --> B["Check current inventory and proposed reply"]
    B --> C{"Availability policy consent and approval valid?"}
    C -->|Yes| D["Confirm authorized reservation or send reply"]
    C -->|No| E["Offer alternatives or hand off to staff"]
    E --> B
    D --> F["Record receipt and customer follow up"]
```

**System behavior and state.** Run carries allowed channel/customer scope and candidate offer context. Booking uses stable operation key and verifies provider result; response must not claim unconfirmed reservation.

**Edge cases and recovery**

- Available room/table becomes unavailable before booking. Recheck and show alternatives rather than confirming stale inventory.
- Provider times out after booking or request involves complaint/refund beyond role. Hold effect status for reconciliation or human handling before retry.

**Acceptance check.** A role answers availability and creates one approved reservation only from current capacity, escalating booking uncertainty without duplicate reservation.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M17-F01 — Define digital employee role

![Functional flow diagram and primary screen wireframe for Define digital employee role](../assets/m17-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Role catalog | Choose role and name, manager and business outcomes. | Create role configuration using agent version and supervisor membership; bind project. |
| 2. Role setup | Select allowed apps, knowledge, languages and duties. | Resolve tool grants, collection permissions and allowed actions. Limit role to contract. |
| 3. Controls | Define budget, working hours, approval and escalation. | Validate policy and tests, preserve audit and allowed delegation. |
| 4. Evaluation | Run realistic role scenarios and activate after review. | Simulate actions, score outcomes and activate only reviewed scoped role. |

### Error and alternate path

- **Condition:** Manager missing or role capability lacks access.
- **Recovery:** Keep setup blocked, request specific grants or remove duty.

**Acceptance check.** A role has accountable manager and approved list of exact tasks before activation.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/agents | List agents |
| POST /v1/workspaces/{workspace_id}/agents | Create agent |
| PATCH /v1/workspaces/{workspace_id}/agents/{id} | Update agent |
| GET /v1/workspaces/{workspace_id}/agents/{id} | Get agent |
| GET /v1/workspaces/{workspace_id}/agent-tools | List agent tools |
| POST /v1/workspaces/{workspace_id}/agent-tools | Create agent tool |
| PATCH /v1/workspaces/{workspace_id}/agent-tools/{id} | Update agent tool |
| GET /v1/workspaces/{workspace_id}/knowledge-bases | List knowledge bases |
| POST /v1/workspaces/{workspace_id}/knowledge-bases | Create knowledge base |
| PATCH /v1/workspaces/{workspace_id}/knowledge-bases/{id} | Update knowledge base |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |

**Related target entities:** agents, agent_tools, knowledge_bases, tasks, approval_requests.

**Interface details still to define.**

- A distinct immutable agent version API and pinning policy need agreement.

**Feature groups covered** — 17.01, 17.02, 17.03.

## Flow M17-F02 — Operate role-specific assignments

![Functional flow diagram and primary screen wireframe for Operate role-specific assignments](../assets/m17-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Role dashboard | Assign task such as lead qualify, candidate triage, invoice review, campaign summary or hospitality enquiry. | Create scoped agent run with role and task inputs; choose approved workflow/tools only. |
| 2. Work queue | Inspect proposed actions and needed context. | Check business prerequisites and document/customer permissions; show planned operations and cost. |
| 3. Human gate | Review contact, finance, HR or customer-facing sensitive decision. | Create human approval where policy requires; reject unapproved action; resume only after durable decision. |
| 4. Result | Inspect outcome, evidence and follow-up task. | Record delivery/write confirmation, unresolved exception and handoff to responsible manager. |

### Error and alternate path

- **Condition:** Role exceeds permissions, encounters uncertain transaction or handoff needed.
- **Recovery:** Pause actions, surface original evidence to manager and log escalation.

**Acceptance check.** Role performs approved simulated job and cannot send or write outside configured tool permissions.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/tool-calls | List tool calls |
| POST /v1/workspaces/{workspace_id}/conversations | Create conversation |
| GET /v1/workspaces/{workspace_id}/tool-calls/{id} | Get tool call |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |

**Related target entities:** conversations, tool_calls, tasks, approval_requests.

**Interface details still to define.**

- Conversation/tool-call contracts support traceability; a distinct agent execution lifecycle and durable scheduling contract need definition.
- workflows has no dedicated matching operation in the selected domains. Confirm interface design before implementation.
- communications has no dedicated matching operation in the selected domains. Confirm interface design before implementation.
- document-jobs has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 17.05, 17.06, 17.07, 17.08, 17.09.

## Flow M17-F03 — Manage performance and limits

![Functional flow diagram and primary screen wireframe for Manage performance and limits](../assets/m17-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Performance | Open daily/monthly role report. | Aggregate task outcomes, confirmed effects, measured costs and unresolved items. |
| 2. Review | Compare actual performance with explicit targets. | Link metrics to agent/tool histories and manager feedback; label estimates. |
| 3. Manager controls | Pause or update duties, tools or spending cap. | Apply authorized state/limits immediately where applicable; create new version for behavior changes. |
| 4. Re-evaluation | Test and approve updated role. | Run quality cases and pin new version; preserve prior role history. |

### Error and alternate path

- **Condition:** Target fails or budget reached.
- **Recovery:** Notify manager and pause relevant future work; preserve last state.

**Acceptance check.** Manager sees actual task outcomes and can pause role before another approved operation.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/tool-calls | List tool calls |
| POST /v1/workspaces/{workspace_id}/conversations | Create conversation |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |
| GET /v1/workspaces/{workspace_id}/daily-metrics | List daily metrics |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |

**Related target entities:** conversations, tool_calls, usage_ledger, daily_metrics, tasks, approval_requests.

**Interface details still to define.**

- Conversation/tool-call contracts support traceability; a distinct agent execution lifecycle and durable scheduling contract need definition.
- daily_metrics supports aggregates; evidence-backed business KPI schema requires detailed formulas.

**Feature groups covered** — 17.04.

## Rules, state and acceptance

- Digital employee is a proposed supervised configuration over agent/approval/analytics domains. Dedicated role and staffing APIs require further contract definition.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M17-F01 — A role has accountable manager and approved list of exact tasks before activation.
- [ ] M17-F02 — Role performs approved simulated job and cannot send or write outside configured tool permissions.
- [ ] M17-F03 — Manager sees actual task outcomes and can pause role before another approved operation.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 20](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 07 Connections & secrets, 12 Human tasks & approvals, 13 AI gateway & generation, 14 Agents, tools & chat, 15 Knowledge & retrieval, 18 Metering, analytics & audit, 19 Templates & sector bundles.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
