# 27. Industry automation solutions

**Planned release:** R2  |  **Module priority:** Very High  |  **Feature groups:** 13

Package workflows, forms, dashboards, data tables, agents, document templates, approvals, integration setup and reports for specific industries.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Business owner, department lead, solution consultant, operator |
| Entry point | Workspace > Solutions > Industry catalog |
| Prerequisites | Selected industry bundle, authorized accounts, data, template and approvals |
| Lifecycle | Browse → Configure → Install draft → Test → Launch → Operate/Improve |
| Relevant sprint tasks | 5.1,5.3,5.9; R2 expansion |
| Current repository baseline | Starter lead-routing sample; sector bundles pending. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [07. Workflow templates & library](./07-workflow-templates-library.md), [09. Analytics & reporting](./09-analytics-reporting.md), [14. Human tasks & approvals](./14-human-tasks-approvals.md), [16. Document intelligence & automation](./16-document-intelligence-automation.md), [17. AI digital employees](./17-ai-digital-employees.md), [18. Agency & white-label management](./18-agency-white-label-management.md), [21. Data synchronization & migration](./21-data-synchronization-migration.md), [22. Omnichannel communication](./22-omnichannel-communication.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

The module flow begins from its product navigation entry point. The primary feature groups below define independent entry points and handoffs; the individual feature flows then expand each named operation.

```mermaid
flowchart TD
    A["Open Industry Solutions catalog"] --> B["Select sector bundle and business goal"]
    B --> C["Resolve accounts, schema and role prerequisites"]
    C --> D{"All required setup ready?"}
    D -->|Yes| E["Install sanitized drafts and run sector fixtures"]
    E --> F["Request review, publish and activate"]
    F --> G["Operate tasks, exceptions and reconciled KPI"]
    D -->|No| H["Correct mapping/provider/approval and retest"]
    H --> C
```

### Module navigation and feature handoffs

- **M27-F01.** Real estate, Healthcare, Restaurants, Hotels, Travel, E-commerce, Digital marketing.
- **M27-F02.** Education, Human resources, Accounting, Manufacturing, Legal services, Logistics.
- **M27-F03.** Shared operational lifecycle for every installed solution: monitor workflows, resolve exceptions and approvals, review measured sector KPIs, and test upgrades. All 13 industry feature groups hand off to this journey after deployment.

A feature can be opened independently from its relevant screen when its prerequisites are met. System transitions, access checks and failure paths follow the parent lifecycle rather than creating a separate execution engine.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [27.01 Real estate](#feature-27-01) | Capture leads, schedule site visits, automate follow-ups and keep brokers informed. | High | M27-F01 / M27-F03 |
| [27.02 Healthcare](#feature-27-02) | Schedule appointments, issue reminders, manage patient communication and route reports through authorized channels. | High | M27-F01 / M27-F03 |
| [27.03 Education](#feature-27-03) | Manage admissions, fees, attendance notices and certificate generation. | High | M27-F02 / M27-F03 |
| [27.04 Restaurants](#feature-27-04) | Connect orders, stock updates, customer feedback and loyalty events. | High | M27-F01 / M27-F03 |
| [27.05 Hotels](#feature-27-05) | Manage reservations, check-in reminders and review requests. | High | M27-F01 / M27-F03 |
| [27.06 Travel](#feature-27-06) | Send booking confirmations, itineraries and payment reminders. | High | M27-F01 / M27-F03 |
| [27.07 Human resources](#feature-27-07) | Coordinate recruitment, onboarding, attendance and leave approvals. | High | M27-F02 / M27-F03 |
| [27.08 Accounting](#feature-27-08) | Prepare invoices, propose reconciliations and request overdue payments. | High | M27-F02 / M27-F03 |
| [27.09 E-commerce](#feature-27-09) | Handle orders, shipping, eligible cart reminders and returns. | High | M27-F01 / M27-F03 |
| [27.10 Digital marketing](#feature-27-10) | Collect leads, manage campaigns and schedule reporting. | High | M27-F01 / M27-F03 |
| [27.11 Manufacturing](#feature-27-11) | Route purchase orders, issue inventory alerts and report production events. | Medium | M27-F02 / M27-F03 |
| [27.12 Legal services](#feature-27-12) | Generate documents, monitor deadlines and deliver client updates. | Medium | M27-F02 / M27-F03 |
| [27.13 Logistics](#feature-27-13) | Track shipments, issue delivery notifications and report delays. | Medium | M27-F02 / M27-F03 |

## Individual feature flows

The following feature specifications expand the parent journeys into the user-facing interaction and corresponding backend behavior. Each flow is a proposed implementation contract for the named source feature.

<a id="feature-27-01"></a>

### Feature 27.01 — Real estate

**Purpose and result.** Capture leads, schedule site visits, automate follow-ups and keep brokers informed.

**Actor.** Real estate sales manager and consultant.

**Entry screen.** Solutions > Real estate pack.

**Prerequisites.** Authorized lead CRM, visit calendar, messaging consent and owner.

**Priority and parent journey.** High · M27-F01 / M27-F03.

**User-side journey and system behavior**

1. **Select lead capture and visit scheduling bundle.** Preview triggers, contact schema, owner assignment, CRM/communication operations and required accounts.
2. **Connect CRM/calendar, map leads and set follow-up rules.** Validate stable lead keys, eligibility, working hours, channel consent and agent permissions; save scoped drafts.
3. **Run synthetic lead through duplicate check, priority and site visit then review deployment.** Show expected created/updated contact, visit confirmation, follow-up schedule and exceptions; activate only eligible workflows.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select lead capture and visit scheduling bundle"] --> B["Connect CRM/calendar, map leads and set follow-up rules"]
    B --> C{"Lead routing, site visit and consent scenarios pass?"}
    C -->|Yes| D["Publish approved real-estate workflows"]
    C -->|No| E["Fix lead mapping, connection or test"]
    E --> B
```

**Edge cases and recovery**

- **Duplicate enquiry arrives from two channels.** Merge/skip per stable lead identity, record source evidence and never send duplicate follow-up.
- **Contact declines messaging or appointment slot unavailable.** Suppress outreach and create permitted manual reschedule/assignee task.

**Acceptance criteria.** Sample enquiry reaches correct broker and one visit/follow-up plan with duplicate suppression.

<a id="feature-27-02"></a>

### Feature 27.02 — Healthcare

**Purpose and result.** Schedule appointments, issue reminders, manage patient communication and route reports through authorized channels.

**Actor.** Clinic or healthcare operations owner.

**Entry screen.** Solutions > Healthcare pack.

**Prerequisites.** Authorized appointment system, approved patient communication scope and data policy.

**Priority and parent journey.** High · M27-F01 / M27-F03.

**User-side journey and system behavior**

1. **Choose appointment/reminder and patient communication processes.** Show required connections, minimal patient fields, restricted data rules and accountable reviewer.
2. **Map appointment records, authorized recipients and reminder timing.** Validate patient identity, consent and allowed channel; restrict sensitive details/files and configure manual review when uncertain.
3. **Simulate booking/change/cancel and routed report with synthetic records.** Confirm no actual patient message/file sent during test, inspect permissions and downstream status before approved deployment.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose appointment/reminder and patient communication processes"] --> B["Map appointment records, authorized recipients and reminder timing"]
    B --> C{"Appointment and protected communication test valid?"}
    C -->|Yes| D["Activate permitted workflows"]
    C -->|No| E["Correct patient identity, recipient or consent setup"]
    E --> B
```

**Edge cases and recovery**

- **Appointment cancelled after reminder queued.** Recheck current appointment and eligible reminder before send; suppress obsolete message.
- **Sensitive patient report or recipient unclear.** Block distribution and create authorized review task; no unauthorized artifact shares.

**Acceptance criteria.** Synthetic appointment cancellation prevents reminder and protected report requires approved recipient scope.

<a id="feature-27-03"></a>

### Feature 27.03 — Education

**Purpose and result.** Manage admissions, fees, attendance notices and certificate generation.

**Actor.** School admissions or academic administration owner.

**Entry screen.** Solutions > Education pack.

**Prerequisites.** Approved admissions/attendance system, fee records, certificate template and reviewer.

**Priority and parent journey.** High · M27-F02 / M27-F03.

**User-side journey and system behavior**

1. **Select admission, attendance, fee reminder and certificate components.** Display included forms, project tables, workflows and expected student schema.
2. **Map authorized student dataset, attendance and template fields.** Validate stable student/enrollment IDs, record source, permissions and invalid row policy.
3. **Run sample admission/attendance/fee/certificate scenarios and review outputs.** Generate synthetic certificate artifacts and show valid/rejected rows, approval and delivery state; approve eligible deployment.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select admission, attendance, fee reminder and certificate components"] --> B["Map authorized student dataset, attendance and template fields"]
    B --> C{"Student mapping, templates and test outcomes valid?"}
    C -->|Yes| D["Publish eligible school bundle"]
    C -->|No| E["Correct student records or template field"]
    E --> B
```

**Edge cases and recovery**

- **Multiple students share name.** Require stable enrollment key rather than matching on names; quarantine ambiguity.
- **Fee already paid or attendance correction arrives.** Recheck current authoritative record before eligible reminder, suppress duplicate/outdated action.

**Acceptance criteria.** Sample student import generates reviewed correct certificate and reports rejected record without exposing another student's data.

<a id="feature-27-04"></a>

### Feature 27.04 — Restaurants

**Purpose and result.** Connect orders, stock updates, customer feedback and loyalty events.

**Actor.** Restaurant operations manager.

**Entry screen.** Solutions > Restaurants pack.

**Prerequisites.** Approved POS/order, stock and customer channels.

**Priority and parent journey.** High · M27-F01 / M27-F03.

**User-side journey and system behavior**

1. **Choose order-to-stock, feedback and loyalty components.** Show order event mapping, stock operation, eligible customer messaging and permission needs.
2. **Connect POS and inventory, configure SKU keys and duplicate order handling.** Validate schema, stock quantity updates, loyalty rules and consent; configure exception/compensation where supported.
3. **Run synthetic paid/canceled/out-of-stock order and feedback fixture.** Simulate stock and eligible message/loyalty outcome; route mismatch to staff task and publish valid paths.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose order-to-stock, feedback and loyalty components"] --> B["Connect POS and inventory, configure SKU keys and duplicate order handling"]
    B --> C{"Order and stock reconciliation scenarios pass?"}
    C -->|Yes| D["Activate restaurant workflows"]
    C -->|No| E["Resolve missing SKU/stock provider or test"]
    E --> B
```

**Edge cases and recovery**

- **Duplicate order callback.** Deduplicate stable order/line key; do not decrement stock or credit loyalty twice.
- **Stock unavailable or order canceled.** Confirm current order/stock state, route approved compensation or staff review; no unconfirmed customer message.

**Acceptance criteria.** Test order creates expected one stock adjustment and correct eligible loyalty outcome while failed order follows exception.

<a id="feature-27-05"></a>

### Feature 27.05 — Hotels

**Purpose and result.** Manage reservations, check-in reminders and review requests.

**Actor.** Hotel front-desk or operations manager.

**Entry screen.** Solutions > Hotels pack.

**Prerequisites.** Approved reservations system, customer consent and staff roles.

**Priority and parent journey.** High · M27-F01 / M27-F03.

**User-side journey and system behavior**

1. **Select reservation/check-in/reminder/review workflow bundle.** Display reservation schema, arrival trigger, authorized channels and staff assignment.
2. **Connect reservation data, configure timezone, check-in window and messaging policy.** Validate reservation key, booking status and guest consent; map required fields and reviewed templates.
3. **Simulate reservation confirmation, changed date and review request.** Compare expected reminders and cancellations, ensure no test message delivery; review and activate allowed workflow.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select reservation/check-in/reminder/review workflow bundle"] --> B["Connect reservation data, configure timezone, check-in window and messaging policy"]
    B --> C{"Reservation state and reminder policy test passes?"}
    C -->|Yes| D["Publish hotel automation"]
    C -->|No| E["Correct booking/timezone or message eligibility"]
    E --> B
```

**Edge cases and recovery**

- **Reservation date changes or cancellation arrives.** Recompute pending reminders using updated booking event and suppress stale occurrence.
- **Guest has opted out of review outreach.** Skip marketing review request; preserve eligible transactional process separately.

**Acceptance criteria.** Fixture confirms changed reservation and canceled booking do not send outdated reminder.

<a id="feature-27-06"></a>

### Feature 27.06 — Travel

**Purpose and result.** Send booking confirmations, itineraries and payment reminders.

**Actor.** Travel agency operations owner.

**Entry screen.** Solutions > Travel pack.

**Prerequisites.** Approved booking/payment systems, traveler contact policy and itinerary template.

**Priority and parent journey.** High · M27-F01 / M27-F03.

**User-side journey and system behavior**

1. **Select confirmation, itinerary generation and payment reminder components.** Preview booking event, itinerary fields, payment status lookup and required channels.
2. **Connect authorized booking and payment connectors, configure booking/client keys.** Validate timezones, document template, authorized recipients and payment reminder conditions.
3. **Simulate confirmed, changed and unpaid booking, review itinerary and messages.** Generate test itinerary and record sample status; confirm paid booking receives no overdue reminder before publishing.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select confirmation, itinerary generation and payment reminder components"] --> B["Connect authorized booking and payment connectors, configure booking/client keys"]
    B --> C{"Booking and payment verification scenarios pass?"}
    C -->|Yes| D["Activate travel bundle"]
    C -->|No| E["Correct status mapping, itinerary or provider"]
    E --> B
```

**Edge cases and recovery**

- **Travel date changes after itinerary drafted.** Invalidate outdated artifact and regenerate approved new version, mark previous receipt/history.
- **Payment status uncertain or already confirmed.** Reconcile provider status before reminder, pause if unknown; never send duplicate request.

**Acceptance criteria.** Sample itinerary reflects current booking details and only an eligible unpaid booking produces approved reminder.

<a id="feature-27-07"></a>

### Feature 27.07 — Human resources

**Purpose and result.** Coordinate recruitment, onboarding, attendance and leave approvals.

**Actor.** HR manager.

**Entry screen.** Solutions > Human resources pack.

**Prerequisites.** Approved HR/recruitment system, employee data scope, reviewer roles.

**Priority and parent journey.** High · M27-F02 / M27-F03.

**User-side journey and system behavior**

1. **Choose recruitment triage, onboarding, attendance and leave approval components.** Show required input fields, templates, assigned HR owner and sensitive data boundaries.
2. **Connect HR system, map employee/candidate IDs and define approval hierarchy.** Validate status, manager grant, retention and required human decision gates; restrict candidate/employee access.
3. **Run synthetic candidate/onboarding and leave decision scenarios.** Confirm employee artifact creation, correct approval path, duplicate suppression and rejected branch before publishing.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose recruitment triage, onboarding, attendance and leave approval components"] --> B["Connect HR system, map employee/candidate IDs and define approval hierarchy"]
    B --> C{"HR mapping and approval rules validated?"}
    C -->|Yes| D["Activate approved HR processes"]
    C -->|No| E["Correct sensitive field, manager or decision form"]
    E --> B
```

**Edge cases and recovery**

- **Missing manager or revoked reviewer.** Escalate/hold pending workflow and request eligible replacement; no unauthorized approval.
- **Duplicate candidate application/onboarding event.** Link stable candidate/employee identity and preserve history; avoid duplicate provisioning.

**Acceptance criteria.** Leave request waits for eligible manager and exactly one decision resumes correct path.

<a id="feature-27-08"></a>

### Feature 27.08 — Accounting

**Purpose and result.** Prepare invoices, propose reconciliations and request overdue payments.

**Actor.** Finance operations manager.

**Entry screen.** Solutions > Accounting pack.

**Prerequisites.** Authorized accounting/ERP, invoice data and payment evidence.

**Priority and parent journey.** High · M27-F02 / M27-F03.

**User-side journey and system behavior**

1. **Select invoicing, reconciliation and overdue reminder components.** Preview supported schema, currency, amount/tax fields and required reviewer roles.
2. **Connect source/ledger and map document/transaction keys and templates.** Validate amount precision, invoice uniqueness, recipient and payment confirmation; configure exception review.
3. **Simulate invoices including invalid and paid/unpaid cases.** Preview document/ledger changes and reminder eligibility; route discrepancies/uncertain status to person; publish approved flow.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select invoicing, reconciliation and overdue reminder components"] --> B["Connect source/ledger and map document/transaction keys and templates"]
    B --> C{"Invoice values and payment evidence reconcile?"}
    C -->|Yes| D["Activate tested accounting processes"]
    C -->|No| E["Resolve invoice/mapping or payment conflict"]
    E --> B
```

**Edge cases and recovery**

- **Duplicate invoice/reference from import.** Detect by stable invoice/issuer key, quarantine conflicts rather than double posting.
- **Payment already received or bank match uncertain.** Suppress reminder when paid, hold suspected mismatch for reconciliation rather than assuming unpaid.

**Acceptance criteria.** Fixture produces correct invoice fields and one reconciliation task for a discrepancy, with no test charge or message.

<a id="feature-27-09"></a>

### Feature 27.09 — E-commerce

**Purpose and result.** Handle orders, shipping, eligible cart reminders and returns.

**Actor.** E-commerce operations owner.

**Entry screen.** Solutions > E-commerce pack.

**Prerequisites.** Storefront/order/shipper providers, approved return rules and communication eligibility.

**Priority and parent journey.** High · M27-F01 / M27-F03.

**User-side journey and system behavior**

1. **Select order, shipping, cart reminder and return workflows.** Preview order lifecycle, fulfillment status, shipment fields and eligible communications.
2. **Map customer/order/payment/shipment keys, return policy and consent.** Validate webhooks, stable line item keys, payment/reconciliation and authorized carrier scope; define uncertain effect handling.
3. **Run synthetic success, payment failure, duplicate callback and return test.** Inspect provider mocks, canceled/returned routes and eligibility; activate only approved workflows.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select order, shipping, cart reminder and return workflows"] --> B["Map customer/order/payment/shipment keys, return policy and consent"]
    B --> C{"Order/payment/shipment cases pass?"}
    C -->|Yes| D["Publish storefront bundle"]
    C -->|No| E["Correct status mapping or exception handling"]
    E --> B
```

**Edge cases and recovery**

- **Duplicate paid callback.** Return same event/run and suppress second fulfillment/notification.
- **Return accepted while shipment in progress.** Consult actual shipment/return status, route uncertain effects to operator and apply approved compensation only.

**Acceptance criteria.** Synthetic order causes one logical fulfillment and correct exception/return route with zero live payment/notification.

<a id="feature-27-10"></a>

### Feature 27.10 — Digital marketing

**Purpose and result.** Collect leads, manage campaigns and schedule reporting.

**Actor.** Digital marketing team lead.

**Entry screen.** Solutions > Marketing pack.

**Prerequisites.** Approved lead/campaign/reporting systems, consent and authorized reporting data.

**Priority and parent journey.** High · M27-F01 / M27-F03.

**User-side journey and system behavior**

1. **Select lead collection, campaign and performance reporting components.** Preview lead form/webhook, destination CRM, segment and metric requirements.
2. **Connect lead sources, configure deduplication, attribution and consent rules.** Validate keys, approved messaging channels and report metric definitions; show unknown attribution fields.
3. **Simulate lead submission and campaign eligibility, validate sample report.** Verify no live send in test, inspect source campaign and duplicate handling; publish reviewed triggers and report schedules.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select lead collection, campaign and performance reporting components"] --> B["Connect lead sources, configure deduplication, attribution and consent rules"]
    B --> C{"Lead and campaign eligibility/report tests pass?"}
    C -->|Yes| D["Activate approved marketing pack"]
    C -->|No| E["Resolve lead source, consent or data gap"]
    E --> B
```

**Edge cases and recovery**

- **One lead arrives via multiple trackers.** Deduplicate using documented identity/attribution policy and maintain source event lineage.
- **Contact opts out after segmentation.** Recheck consent before dispatch and record suppressed recipient.

**Acceptance criteria.** Test lead routes exactly once to CRM and report metrics trace to known source records.

<a id="feature-27-11"></a>

### Feature 27.11 — Manufacturing

**Purpose and result.** Route purchase orders, issue inventory alerts and report production events.

**Actor.** Manufacturing production or procurement lead.

**Entry screen.** Solutions > Manufacturing pack.

**Prerequisites.** Authorized ERP, purchase order and inventory data.

**Priority and parent journey.** Medium · M27-F02 / M27-F03.

**User-side journey and system behavior**

1. **Choose purchase order, inventory alert and production event workflows.** Show expected supplier, SKU, PO and production status fields; identify required reviewer.
2. **Map ERP/item keys, thresholds and approval/escalation rules.** Validate units of measure, quantity and statuses, configure stable effect identity for updates.
3. **Run fixture for stock threshold, rejected PO and delayed production event.** Inspect alert/approval paths, invalid items and reconciliation; activate eligible tested workflows.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose purchase order, inventory alert and production event workflows"] --> B["Map ERP/item keys, thresholds and approval/escalation rules"]
    B --> C{"Quantity, approval and production events verified?"}
    C -->|Yes| D["Publish approved manufacturing workflows"]
    C -->|No| E["Correct unit/identity or approval policy"]
    E --> B
```

**Edge cases and recovery**

- **Unit mismatch between supplier and inventory.** Block/convert only approved unit rule and quarantine ambiguous quantities.
- **Duplicate production stock event.** Deduplicate event/operation identity before updating inventory or sending alert.

**Acceptance criteria.** Fixture creates one stock alert and rejected PO does not advance unapproved order action.

<a id="feature-27-12"></a>

### Feature 27.12 — Legal services

**Purpose and result.** Generate documents, monitor deadlines and deliver client updates.

**Actor.** Legal operations or case manager.

**Entry screen.** Solutions > Legal services pack.

**Prerequisites.** Authorized matter records, deadline source, document template and permissions.

**Priority and parent journey.** Medium · M27-F02 / M27-F03.

**User-side journey and system behavior**

1. **Choose document generation, calendar deadline and client update components.** Display matter fields, assigned reviewer and protected document/communication requirements.
2. **Configure templates, matter keys, deadline timezone and approved recipients.** Validate access, jurisdiction/calendar source as provided by owner and optional approval before delivery; mark unknown date calculation for review.
3. **Simulate draft document and deadline update with sample matter.** Inspect preview, changed deadline suppression and recipient authorization; submit eligible workflows for review.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose document generation, calendar deadline and client update components"] --> B["Configure templates, matter keys, deadline timezone and approved recipients"]
    B --> C{"Matter, document and deadline policy verified?"}
    C -->|Yes| D["Activate approved legal processes"]
    C -->|No| E["Hold for authorized matter owner correction"]
    E --> B
```

**Edge cases and recovery**

- **Deadline source changes after reminder scheduled.** Revalidate current matter deadline, cancel stale occurrence and preserve historical event record.
- **Document recipient not authorized or template version stale.** Block delivery and require correct approval/template revision.

**Acceptance criteria.** Test matter generates reviewed document and updated deadline prevents obsolete reminder without leaking matter information.

<a id="feature-27-13"></a>

### Feature 27.13 — Logistics

**Purpose and result.** Track shipments, issue delivery notifications and report delays.

**Actor.** Logistics coordinator.

**Entry screen.** Solutions > Logistics pack.

**Prerequisites.** Approved carrier, shipment and customer contact systems.

**Priority and parent journey.** Medium · M27-F02 / M27-F03.

**User-side journey and system behavior**

1. **Select shipment tracking, delivery notifications and delay reporting components.** Preview carrier events, tracking key, status/ETA schema and eligible customer messaging.
2. **Connect authorized carrier and map shipment transitions and fallback/escalation.** Validate tracking number, signed callback and out-of-order event policy; configure notification consent and retry bounds.
3. **Simulate delivered, delayed and duplicate/out-of-order event scenarios.** Inspect current shipment state, action dedupe and exception routing; approve and activate triggers.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select shipment tracking, delivery notifications and delay reporting components"] --> B["Connect authorized carrier and map shipment transitions and fallback/escalation"]
    B --> C{"Shipment state and delivery notification tests pass?"}
    C -->|Yes| D["Publish approved logistics workflows"]
    C -->|No| E["Correct carrier schema/state or contact policy"]
    E --> B
```

**Edge cases and recovery**

- **Carrier sends old status after delivered receipt.** Do not regress final confirmed state; preserve event evidence and mark out-of-order.
- **Tracking number unmatched or delivery status uncertain.** Quarantine for operator reconciliation and suppress premature delivered message.

**Acceptance criteria.** Sample duplicate carrier event records one notification and delayed shipment is visible in exception report.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M27-F01 — Install and validate lead, appointment and customer journeys

![Functional flow diagram and primary screen wireframe for Install and validate lead, appointment and customer journeys](../assets/m27-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Solutions catalog | Choose real estate, healthcare, restaurant, hotel, travel, commerce or marketing pack. | List pinned templates, forms, credentials, data schema and sector-specific ownership requirements. |
| 2. Setup wizard | Connect approved CRM, booking, order, communication or marketing systems. | Check local provider permissions and communication consent; remap resources without private source data. |
| 3. Simulation | Run domain scenario from lead/appointment/order/campaign to notification or follow-up. | Use synthetic fixture, expected routes and blocked send/payment, test duplicates and exceptions. |
| 4. Launch | Review outcome, publish approved versions and activate triggers. | Deploy authorized sector workflows, link operational dashboard and setup checklist. |

### Error and alternate path

- **Condition:** Missing provider permission, incorrect booking/order mapping or sensitive medical/customer data issue.
- **Recovery:** Keep affected workflow inactive; require corrected mapping/consent/access and retest.

**Acceptance check.** Real-estate lead flows through capture, deduplication, visit and follow-up in test before deployment; household/customer data stays scoped.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/bundles | List bundles |
| POST /v1/workspaces/{workspace_id}/bundles | Create bundle |
| PATCH /v1/workspaces/{workspace_id}/bundles/{id} | Update bundle |
| POST /v1/workspaces/{workspace_id}/bundles/{id}/install | Install a bundle |
| GET /v1/workspaces/{workspace_id}/bundle-items | List bundle items |
| POST /v1/workspaces/{workspace_id}/bundle-items | Create bundle item |
| GET /v1/workspaces/{workspace_id}/template-installs | List template installs |
| POST /v1/workspaces/{workspace_id}/template-installs | Install a template |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/publish | Publish a revision |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |

**Related target entities:** bundles, bundle_items, template_installs, workflows, connections, contacts, communications.

**Feature groups covered** — 27.01, 27.02, 27.04, 27.05, 27.06, 27.09, 27.10.

## Flow M27-F02 — Install back-office and education process

![Functional flow diagram and primary screen wireframe for Install back-office and education process](../assets/m27-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Solutions catalog | Choose education, HR, accounting, manufacturing, legal or logistics pack. | Prepare dependency manifest and industry data fields, role assignments and expected outputs. |
| 2. Configuration | Map imported records, connect authorized systems and templates. | Validate field types, duplicate keys, document permissions, deadlines and human approval policy. |
| 3. Simulation | Test admissions/leave/invoice/stock/deadline/shipment scenario with fixtures. | Run validation, route to approvals, produce sample output and expected exception report without production writes. |
| 4. Install review | Approve setup, activate eligible workflows and assign owner. | Create versions and deployment, keep unresolved items inactive, link tasks/reports. |

### Error and alternate path

- **Condition:** Invalid source data, untrusted document, missing reviewer or unsupported action.
- **Recovery:** Isolate records, route review and preserve inactive deployment until tests pass.

**Acceptance check.** Education pack turns approved sample student records into reviewed certificate outputs and reports per-row failures.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/bundles | List bundles |
| POST /v1/workspaces/{workspace_id}/bundles | Create bundle |
| PATCH /v1/workspaces/{workspace_id}/bundles/{id} | Update bundle |
| POST /v1/workspaces/{workspace_id}/bundles/{id}/install | Install a bundle |
| GET /v1/workspaces/{workspace_id}/template-installs | List template installs |
| POST /v1/workspaces/{workspace_id}/template-installs | Install a template |
| GET /v1/workspaces/{workspace_id}/data-tables | List data tables |
| POST /v1/workspaces/{workspace_id}/data-tables | Create data table |
| PATCH /v1/workspaces/{workspace_id}/data-tables/{id} | Update data table |
| GET /v1/workspaces/{workspace_id}/document-jobs | List document jobs |
| POST /v1/workspaces/{workspace_id}/document-jobs | Process a document |
| GET /v1/workspaces/{workspace_id}/sync-jobs | List sync jobs |
| POST /v1/workspaces/{workspace_id}/sync-jobs | Create sync job |
| PATCH /v1/workspaces/{workspace_id}/sync-jobs/{id} | Update sync job |

**Related target entities:** bundles, template_installs, data_tables, document_jobs, sync_jobs, tasks, approval_requests, workflows.

**Feature groups covered** — 27.03, 27.07, 27.08, 27.11, 27.12, 27.13.

## Flow M27-F03 — Operate bundle and measure sector results

![Functional flow diagram and primary screen wireframe for Operate bundle and measure sector results](../assets/m27-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Operations dashboard | Open installed bundle and select department/branch with access. | Aggregate scoped workflows, tasks, records and metrics using template install ID. |
| 2. Exceptions | Inspect failed actions, pending review or delivery issue. | Link authorized run, task, document and communication evidence; offer controlled actions. |
| 3. ROI report | Review time saved, cost, domain metric and reconciliation. | Use comparable measured source data and label estimates; show unresolved errors. |
| 4. Upgrade | Review new template package version and test proposed changes. | Diff installed customization, preserve active version and require verified setup before adoption. |

### Error and alternate path

- **Condition:** Metric unavailable or bundle update conflicts with custom processes.
- **Recovery:** Mark unknown metric, preserve working deployment and ask owner to resolve mismatch.

**Acceptance check.** Business owner sees each installed workflow, pending approvals, failures, and reconciled outcome metrics for its own workspace.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/bundles | List bundles |
| POST /v1/workspaces/{workspace_id}/bundles | Create bundle |
| PATCH /v1/workspaces/{workspace_id}/bundles/{id} | Update bundle |
| POST /v1/workspaces/{workspace_id}/bundles/{id}/install | Install a bundle |
| GET /v1/workspaces/{workspace_id}/template-installs | List template installs |
| POST /v1/workspaces/{workspace_id}/template-installs | Install a template |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |
| GET /v1/workspaces/{workspace_id}/daily-metrics | List daily metrics |

**Related target entities:** bundles, template_installs, runs, tasks, approval_requests, usage_ledger, daily_metrics.

**Interface details still to define.**

- daily_metrics supports aggregates; evidence-backed business KPI schema requires detailed formulas.

**Feature groups covered** — 27.01, 27.02, 27.03, 27.04, 27.05, 27.06, 27.07, 27.08, 27.09, 27.10, 27.11, 27.12, 27.13.

## Rules, state and acceptance

- Industry bundles are versioned packaged workflows, not separate engines. They reuse common permission, credential, test, deployment and operational controls.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M27-F01 — Real-estate lead flows through capture, deduplication, visit and follow-up in test before deployment; household/customer data stays scoped.
- [ ] M27-F02 — Education pack turns approved sample student records into reviewed certificate outputs and reports per-row failures.
- [ ] M27-F03 — Business owner sees each installed workflow, pending approvals, failures, and reconciled outcome metrics for its own workspace.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 30](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 04 Workflow authoring, 06 Connector registry & SDK, 07 Connections & secrets, 08 Triggers, schedules & forms, 09 Runtime & dispatch, 11 Files & project data, 12 Human tasks & approvals, 14 Agents, tools & chat, 18 Metering, analytics & audit, 19 Templates & sector bundles, 20 Omnichannel communication, 21 Document automation & data sync.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
