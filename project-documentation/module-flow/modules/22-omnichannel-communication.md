# 22. Omnichannel communication

**Planned release:** R2  |  **Module priority:** Very High  |  **Feature groups:** 8

Give support and sales teams one inbox for customer conversations, workflow events and handoffs across approved channels.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Sales/service agent, team lead, campaign manager, compliance owner |
| Entry point | Workspace > Communications > Channels / Inbox / Journeys |
| Prerequisites | Authorized communication providers, contact consent and templates |
| Lifecycle | Channel connected → Thread open/assigned → Message pending/sent/delivered/failed → Closed |
| Relevant sprint tasks | R2 communications; 3.5 early provider action |
| Current repository baseline | No live messaging or inbox in starter. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [02. Workflow execution engine](./02-workflow-execution-engine.md), [04. Integration management](./04-integration-management.md), [06. Credentials & security](./06-credentials-security.md), [09. Analytics & reporting](./09-analytics-reporting.md), [14. Human tasks & approvals](./14-human-tasks-approvals.md), [17. AI digital employees](./17-ai-digital-employees.md), [27. Industry automation solutions](./27-industry-automation-solutions.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

The module flow begins from its product navigation entry point. The primary feature groups below define independent entry points and handoffs; the individual feature flows then expand each named operation.

```mermaid
flowchart TD
    A["Open Communications"] --> B["Connect approved channel and consent data"]
    B --> C["Test channel callbacks and consent policy"]
    C --> D{"Channel and event accepted?"}
    D -->|Yes| E["Open inbox or design customer journey"]
    E --> F["Check consent, send and track provider receipt"]
    F --> G["Review analysis and follow up or close"]
    D -->|No| H["Fix channel/consent or route to support"]
    H --> C
```

### Module navigation and feature handoffs

- **M22-F01.** Messaging channels, Consent management, Channel expansion.
- **M22-F02.** Team inbox, Automated replies, Conversation analysis.
- **M22-F03.** Customer journeys, Delivery reporting.

A feature can be opened independently from its relevant screen when its prerequisites are met. System transitions, access checks and failure paths follow the parent lifecycle rather than creating a separate execution engine.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [22.01 Messaging channels](#feature-22-01) | Start with WhatsApp Business, email and website live chat. Track provider message IDs and delivery events. | High | M22-F01 |
| [22.02 Team inbox](#feature-22-02) | Unify contact records, conversation history, staff assignment, ownership and escalation in a shared queue. | High | M22-F02 |
| [22.03 Automated replies](#feature-22-03) | Apply approved response rules and templates. Generate AI drafts and allow staff to take over with full conversation context. | High | M22-F02 |
| [22.04 Consent management](#feature-22-04) | Record opt-in scope and opt-outs by channel. Check template rules, sending permissions and suppression lists before delivery. | High | M22-F01 |
| [22.05 Customer journeys](#feature-22-05) | Segment contacts, schedule messages, configure follow-up sequences and run eligible broadcasts and drip campaigns. | High | M22-F03 |
| [22.06 Delivery reporting](#feature-22-06) | Show sent, delivered and failed messages plus read status when the provider makes it available. | High | M22-F03 |
| [22.07 Channel expansion](#feature-22-07) | Add Instagram, Facebook Messenger, SMS, Telegram, Slack, Microsoft Teams and voice integrations as provider access permits. | Medium | M22-F01 |
| [22.08 Conversation analysis](#feature-22-08) | Track sentiment, first response, resolution time and escalations. Route sensitive conversations to staff for review. | Medium | M22-F02 |

## Individual feature flows

The following feature specifications expand the parent journeys into the user-facing interaction and corresponding backend behavior. Each flow is a proposed implementation contract for the named source feature.

<a id="feature-22-01"></a>

### Feature 22.01 — Messaging channels

**Purpose and result.** Start with WhatsApp Business, email and website live chat. Track provider message IDs and delivery events.

**Actor.** Channel administrator.

**Entry screen.** Communications > Channels > Add channel.

**Prerequisites.** Approved WhatsApp/email/web chat provider and authorized account.

**Priority and parent journey.** High · M22-F01.

**User-side journey and system behavior**

1. **Select channel and authorize provider account.** Display supported operation/version, required scopes and connector status.
2. **Configure inbound callbacks and sender identity.** Validate tenant/channel route, signature policy and test endpoint; store protected connection reference.
3. **Test sample inbound/outbound within permitted test account.** Record event ID, provider receipt and channel health, keep channel inactive if checks fail.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select channel and authorize provider account"] --> B["Configure inbound callbacks and sender identity"]
    B --> C{"Channel authorization and callback verified?"}
    C -->|Yes| D["Activate channel and open inbox"]
    C -->|No| E["Reconnect or correct callback setup"]
    E --> B
```

**Edge cases and recovery**

- **Provider credential expires during test.** Show disconnected state and require renewal before enabling send.
- **Callback signature or sender mismatch.** Reject inbound delivery and show precise test finding without creating thread.

**Acceptance criteria.** A tested channel receives and records one signed test event and does not send from an unapproved sender.

<a id="feature-22-02"></a>

### Feature 22.02 — Team inbox

**Purpose and result.** Unify contact records, conversation history, staff assignment, ownership and escalation in a shared queue.

**Actor.** Sales or service agent.

**Entry screen.** Communications > Inbox.

**Prerequisites.** Active channel, thread visibility and assigned role.

**Priority and parent journey.** High · M22-F02.

**User-side journey and system behavior**

1. **Filter assigned and unassigned conversations.** List allowed threads, latest customer event, channel and unread status.
2. **Open thread and claim or assign owner.** Validate assignment grant and append assignment event, display contact and redacted timeline.
3. **Read and reply or escalate, then close when resolved.** Recheck consent and role before send, record receipt and thread status.

**Feature decision flow**

```mermaid
flowchart TD
    A["Filter assigned and unassigned conversations"] --> B["Open thread and claim or assign owner"]
    B --> C{"Conversation resolved or needs handoff?"}
    C -->|Yes| D["Close with recorded outcome"]
    C -->|No| E["Assign human escalation"]
    E --> B
```

**Edge cases and recovery**

- **Duplicate inbound provider event.** Deduplicate by channel/provider event ID; increment unread once only.
- **Two agents claim same thread.** Use latest assignment state and show conflict to second claimant; keep one responsible owner.

**Acceptance criteria.** A thread is visible only to granted agents and competing assignment cannot overwrite accepted owner.

<a id="feature-22-03"></a>

### Feature 22.03 — Automated replies

**Purpose and result.** Apply approved response rules and templates. Generate AI drafts and allow staff to take over with full conversation context.

**Actor.** Service manager and agent.

**Entry screen.** Inbox > Reply rules and automation.

**Prerequisites.** Approved template/model policy, eligible channel and consent.

**Priority and parent journey.** High · M22-F02.

**User-side journey and system behavior**

1. **Choose reaction to permitted message intent.** Configure rule/trigger, template and approved automated response policy against selected channel.
2. **Preview suggested reply from fixture or current authorized thread.** Validate content, channel templates, context visibility and escalation conditions; label AI uncertainty.
3. **Approve or enable rule after testing.** For each eligible event recheck consent, compute stable logical send key and save delivery result.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose reaction to permitted message intent"] --> B["Preview suggested reply from fixture or current authorized thread"]
    B --> C{"Reply permitted and confidence acceptable?"}
    C -->|Yes| D["Queue approved reply"]
    C -->|No| E["Route to human review"]
    E --> B
```

**Edge cases and recovery**

- **Uncertain model answer or regulated content.** Show original message and suggested draft, require person to approve before any send.
- **Rule triggers on its own outgoing message.** Differentiate inbound/outbound events and suppress reply loop.

**Acceptance criteria.** An automated reply sends only once for eligible inbound event and escalates uncertain context to person.

<a id="feature-22-04"></a>

### Feature 22.04 — Consent management

**Purpose and result.** Record opt-in scope and opt-outs by channel. Check template rules, sending permissions and suppression lists before delivery.

**Actor.** Contact owner and compliance manager.

**Entry screen.** Communications > Contacts > Consent.

**Prerequisites.** Authorized contact identity and channel.

**Priority and parent journey.** High · M22-F01.

**User-side journey and system behavior**

1. **Open contact and record opt-in or opt-out details.** Capture channel, scope, evidence source and time; store consent event.
2. **Review effective preference and journey membership.** Compute latest applicable permission, display blocked campaigns and affected message types.
3. **Confirm change and inspect future send eligibility.** Apply preference immediately to new and queued sends, append audit/event record.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open contact and record opt-in or opt-out details"] --> B["Review effective preference and journey membership"]
    B --> C{"Contact currently eligible for requested send?"}
    C -->|Yes| D["Allow approved send subject to other policy"]
    C -->|No| E["Exclude contact and show reason"]
    E --> B
```

**Edge cases and recovery**

- **Opt-out after audience preview.** Recheck consent immediately at dispatch, exclude contact and record suppression.
- **Consent evidence missing or channel differs.** Keep permission unknown/blocked and request valid channel-specific evidence.

**Acceptance criteria.** Opted-out contact is never sent a new covered message even from queued campaign.

<a id="feature-22-05"></a>

### Feature 22.05 — Customer journeys

**Purpose and result.** Segment contacts, schedule messages, configure follow-up sequences and run eligible broadcasts and drip campaigns.

**Actor.** Campaign manager.

**Entry screen.** Communications > Journeys > New.

**Prerequisites.** Authorized template, contact segment, permitted channel.

**Priority and parent journey.** High · M22-F03.

**User-side journey and system behavior**

1. **Build audience segment and select channel sequence.** Preview eligible/blocked counts, opt-in requirements and supported templates.
2. **Configure delays, timezone, frequency and fallback.** Validate scheduling, content and per-contact operation policy with synthetic test.
3. **Review exact campaign version and activate.** Store version and stable per-contact send key, recheck consent at each action and expose progress.

**Feature decision flow**

```mermaid
flowchart TD
    A["Build audience segment and select channel sequence"] --> B["Configure delays, timezone, frequency and fallback"]
    B --> C{"Audience, template and schedule validated?"}
    C -->|Yes| D["Activate approved journey"]
    C -->|No| E["Correct audience or configuration"]
    E --> B
```

**Edge cases and recovery**

- **Contact opts out after scheduling.** Suppress its upcoming messages without canceling eligible audience.
- **Provider limits delivery or fallback is not authorized.** Pause/throttle and route to approved alternative only; show blocked recipients.

**Acceptance criteria.** A scheduled journey handles consent changes and no duplicate sends on callback/retry.

<a id="feature-22-06"></a>

### Feature 22.06 — Delivery reporting

**Purpose and result.** Show sent, delivered and failed messages plus read status when the provider makes it available.

**Actor.** Campaign manager and operator.

**Entry screen.** Communications > Delivery reports.

**Prerequisites.** Provider receipt and event history.

**Priority and parent journey.** High · M22-F03.

**User-side journey and system behavior**

1. **Filter by channel, journey, date and status.** Aggregate scoped logical sends and latest signed delivery events; show unknown/unconfirmed separately.
2. **Open failed/delayed delivery and inspect receipt.** Return provider message ID, attempt history and permitted error detail.
3. **Export report or request eligible retry.** Reconcile provider outcome, enforce consent and send-key policy, record new attempt only when safe.

**Feature decision flow**

```mermaid
flowchart TD
    A["Filter by channel, journey, date and status"] --> B["Open failed/delayed delivery and inspect receipt"]
    B --> C{"Provider delivery status confirmed?"}
    C -->|Yes| D["Report outcome or eligible retry"]
    C -->|No| E["Hold pending reconciliation"]
    E --> B
```

**Edge cases and recovery**

- **Duplicate or out-of-order delivery callback.** Idempotently apply ordered status without inflating counts or reverting known terminal state.
- **Provider never returns receipt.** Mark unknown, provide manual reconciliation and prevent blind resending.

**Acceptance criteria.** Report totals distinguish pending, delivered, failed and suppressed messages and attach provider evidence.

<a id="feature-22-07"></a>

### Feature 22.07 — Channel expansion

**Purpose and result.** Add Instagram, Facebook Messenger, SMS, Telegram, Slack, Microsoft Teams and voice integrations as provider access permits.

**Actor.** Channel administrator.

**Entry screen.** Communications > Channel catalog.

**Prerequisites.** Approved provider operations, test access and local channel policy.

**Priority and parent journey.** Medium · M22-F01.

**User-side journey and system behavior**

1. **Open channel catalog and choose new candidate such as Telegram/SMS/Instagram.** Show supported versions, capability requirements and connection instructions.
2. **Configure candidate connector and validate templates/callbacks.** Test authorized account using fixture, verify sender/recipient and error mapping; disclose unavailable actions.
3. **Approve channel capability when test passes.** Install pinned connector operation and expose only supported action routes in inbox/journeys.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open channel catalog and choose new candidate such as Telegram/SMS/Instagram"] --> B["Configure candidate connector and validate templates/callbacks"]
    B --> C{"Channel scope and required operations verified?"}
    C -->|Yes| D["Enable supported capabilities"]
    C -->|No| E["Keep candidate disabled and correct setup"]
    E --> B
```

**Edge cases and recovery**

- **Candidate provider lacks commercial/API access.** Mark unsupported until authorized and do not present live send action.
- **Channel supports send but not read receipt.** Expose only supported states; avoid claiming read analytics.

**Acceptance criteria.** Newly enabled channel can send and ingest supported events with verified test evidence and no unsupported action enabled.

<a id="feature-22-08"></a>

### Feature 22.08 — Conversation analysis

**Purpose and result.** Track sentiment, first response, resolution time and escalations. Route sensitive conversations to staff for review.

**Actor.** Team lead and analytics user.

**Entry screen.** Communications > Conversations > Analysis.

**Prerequisites.** Permitted conversation data, redacted context and measured response times.

**Priority and parent journey.** Medium · M22-F02.

**User-side journey and system behavior**

1. **Select team/thread and analysis period.** Load scope-filtered conversation events and timestamps; display data availability.
2. **Review sentiment, first response and resolution metrics.** Run approved analysis only on permitted content and calculate observed times from recorded events, mark uncertain sentiment.
3. **Inspect evidence and create human follow-up if needed.** Link metric or suggested category to authorized source conversation and record owner decision.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select team/thread and analysis period"] --> B["Review sentiment, first response and resolution metrics"]
    B --> C{"Analysis evidence adequate for action?"}
    C -->|Yes| D["Apply reviewable classification or report"]
    C -->|No| E["Mark uncertain and request manual review"]
    E --> B
```

**Edge cases and recovery**

- **Incomplete message timeline.** Show partial timing and exclude missing endpoints from resolved-time aggregate.
- **Sensitive content or ambiguous sentiment.** Filter restricted data before model request; mark low confidence and keep human review available.

**Acceptance criteria.** Metrics link to actual timestamps and uncertain sentiment never silently changes customer workflow.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M22-F01 — Connect channel and govern audience consent

![Functional flow diagram and primary screen wireframe for Connect channel and govern audience consent](../assets/m22-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Channels | Connect approved WhatsApp/email/SMS/other channel account. | Bind local connection, validate callback signature and available channel operations. |
| 2. Contacts | Import or link an authorized contact identity. | Normalize channel addresses, deduplicate identities within workspace and record source. |
| 3. Consent | Record opt-in basis/scope or opt-out preference. | Store consent event and effective channel preference; check channel-specific policy. |
| 4. Channels | Test inbound/outbound with authorized test account. | Validate callback and send test only under permission and consent. |

### Error and alternate path

- **Condition:** No consent, unapproved channel or signature invalid.
- **Recovery:** Reject/ignore unauthorized delivery and block send with reason.

**Acceptance check.** Contact opting out is excluded from next eligible outbound action across relevant campaign.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |
| PATCH /v1/workspaces/{workspace_id}/connections/{id} | Update connection |
| GET /v1/workspaces/{workspace_id}/contacts | List contacts |
| POST /v1/workspaces/{workspace_id}/contacts | Create contact |
| PATCH /v1/workspaces/{workspace_id}/contacts/{id} | Update contact |
| GET /v1/workspaces/{workspace_id}/contact-channels | List contact channels |
| POST /v1/workspaces/{workspace_id}/contact-channels | Create contact channel |
| GET /v1/workspaces/{workspace_id}/consents | List consents |
| POST /v1/workspaces/{workspace_id}/consents | Create consent |

**Related target entities:** connections, contacts, contact_channels, consents.

**Feature groups covered** — 22.01, 22.04, 22.07.

## Flow M22-F02 — Handle customer inbox and automated replies

![Functional flow diagram and primary screen wireframe for Handle customer inbox and automated replies](../assets/m22-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Team inbox | Open incoming event and assign thread. | Verify channel/event ID, deduplicate, link contact and authorized team assignment. |
| 2. Conversation | Read conversation and approved reply suggestions. | Use permitted templates or AI context, show source/uncertainty and escalation triggers. |
| 3. Reply | Draft or approve outgoing message. | Recheck consent, template/provider rules, allowed channel and operator grant immediately before send. |
| 4. Thread detail | Inspect send receipt, response metrics and close/escalate. | Reconcile delivery events and store conversation analysis with visible basis. |

### Error and alternate path

- **Condition:** Provider throttles, sentiment uncertain, consent withdrawn or duplicate callback.
- **Recovery:** Retry only eligible logical sends after reconciliation; route uncertain sensitive content to person.

**Acceptance check.** A duplicate incoming callback creates one thread event and an opted-out contact receives no new automated reply.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/threads | List threads |
| POST /v1/workspaces/{workspace_id}/threads | Create thread |
| PATCH /v1/workspaces/{workspace_id}/threads/{id} | Update thread |
| GET /v1/workspaces/{workspace_id}/communications | List communications |
| POST /v1/workspaces/{workspace_id}/communications | Send a message |
| GET /v1/workspaces/{workspace_id}/delivery-events | List delivery events |
| GET /v1/workspaces/{workspace_id}/contacts | List contacts |
| POST /v1/workspaces/{workspace_id}/contacts | Create contact |
| PATCH /v1/workspaces/{workspace_id}/contacts/{id} | Update contact |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |

**Related target entities:** threads, communications, delivery_events, contacts, tasks, approval_requests.

**Feature groups covered** — 22.02, 22.03, 22.08.

## Flow M22-F03 — Manage journey and delivery results

![Functional flow diagram and primary screen wireframe for Manage journey and delivery results](../assets/m22-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Journey builder | Choose segment and channel sequence with approved content. | Resolve contact set, consent status, template constraints and rate policy; preview exact audience. |
| 2. Schedule | Set local timezone, frequency, exclusions and test case. | Validate campaign scope and expected send counts; use test fixtures for dry run. |
| 3. Launch | Approve launch or activation under policy. | Persist campaign/version and idempotent per-contact message keys; check consent again immediately at dispatch. |
| 4. Delivery reporting | Track sent/delivered/read/failed and review fallback. | Process signed status callbacks idempotently; aggregate real outcomes and allow eligible fallback only. |

### Error and alternate path

- **Condition:** Opt-out arrives after audience preview or send outcome ambiguous.
- **Recovery:** Exclude contact at dispatch and reconcile provider status before resend.

**Acceptance check.** A scheduled journey updates actual eligible audience as consent changes and records delivery evidence.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/campaigns | List campaigns |
| POST /v1/workspaces/{workspace_id}/campaigns | Create campaign |
| PATCH /v1/workspaces/{workspace_id}/campaigns/{id} | Update campaign |
| POST /v1/workspaces/{workspace_id}/campaigns/{id}/launch | Launch a campaign |
| GET /v1/workspaces/{workspace_id}/communications | List communications |
| POST /v1/workspaces/{workspace_id}/communications | Send a message |
| GET /v1/workspaces/{workspace_id}/delivery-events | List delivery events |
| GET /v1/workspaces/{workspace_id}/consents | List consents |
| POST /v1/workspaces/{workspace_id}/consents | Create consent |
| GET /v1/workspaces/{workspace_id}/run-events | List run events |

**Related target entities:** campaigns, communications, delivery_events, consents, run_events.

**Feature groups covered** — 22.05, 22.06.

## Rules, state and acceptance

- Consent is independent from campaign state. Deduplicate inbound events and external sends; verify provider signatures and tenant routing.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M22-F01 — Contact opting out is excluded from next eligible outbound action across relevant campaign.
- [ ] M22-F02 — A duplicate incoming callback creates one thread event and an opted-out contact receives no new automated reply.
- [ ] M22-F03 — A scheduled journey updates actual eligible audience as consent changes and records delivery evidence.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 25](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 07 Connections & secrets, 08 Triggers, schedules & forms, 09 Runtime & dispatch, 10 Steps, retries & incidents, 12 Human tasks & approvals, 18 Metering, analytics & audit, 20 Omnichannel communication.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
