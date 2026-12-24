# 25. AI cost & model management

**Planned release:** R2  |  **Module priority:** High  |  **Feature groups:** 8

Help administrators decide which models may handle each task, how much they may spend and when the system must stop or request approval.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Workspace AI admin, finance, model evaluator, agent owner |
| Entry point | Settings > AI Models / Usage / Policies |
| Prerequisites | Approved providers, connection scope, pricing/usage data and budget policy |
| Lifecycle | Provider configured → Allowed → Metered → Budget checked → Routed/Blocked |
| Relevant sprint tasks | 1.7,4.4,4.10,4.12; R2 controls |
| Current repository baseline | One AI endpoint configurable via backend settings; no admin management. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [06. Credentials & security](./06-credentials-security.md), [09. Analytics & reporting](./09-analytics-reporting.md), [10. AI agents](./10-ai-agents.md), [17. AI digital employees](./17-ai-digital-employees.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

The module flow begins from its product navigation entry point. The primary feature groups below define independent entry points and handoffs; the individual feature flows then expand each named operation.

```mermaid
flowchart TD
    A["Open AI Model settings"] --> B["Authorize provider and configure model scope"]
    B --> C["Test model capability, auth and data policy"]
    C --> D{"Model test and data policy valid?"}
    D -->|Yes| E["Configure routing, fallback and spend rules"]
    E --> F["Meter requests and evaluate benchmark and prompt variants"]
    F --> G["Monitor and approve model changes"]
    D -->|No| H["Block disallowed provider, budget or data class"]
    H --> C
```

### Module navigation and feature handoffs

- **M25-F01.** Provider catalog, Intelligent routing, Provider fallback, Data filtering.
- **M25-F02.** Usage accounting, Budgets.
- **M25-F03.** Benchmarking, Prompt efficiency.

A feature can be opened independently from its relevant screen when its prerequisites are met. System transitions, access checks and failure paths follow the parent lifecycle rather than creating a separate execution engine.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [25.01 Provider catalog](#feature-25-01) | Manage provider connections, customer-supplied API keys, approved local endpoints and model access by role. | High | M25-F01 |
| [25.02 Usage accounting](#feature-25-02) | Measure token use and cost per workflow, agent and department. Export reports with the model and pricing assumptions. | High | M25-F02 |
| [25.03 Budgets](#feature-25-03) | Set daily and monthly limits, notify owners near thresholds and enforce spending policy before launching work. | High | M25-F02 |
| [25.04 Intelligent routing](#feature-25-04) | Choose an eligible model using cost, latency, quality, balanced performance or privacy preferences. | High | M25-F01 |
| [25.05 Provider fallback](#feature-25-05) | Move requests to an approved alternative only when data handling rules, tool support and response format remain compatible. | High | M25-F01 |
| [25.06 Data filtering](#feature-25-06) | Detect sensitive values and apply policy before provider submission. Refuse a request when no compliant route exists. | High | M25-F01 |
| [25.07 Benchmarking](#feature-25-07) | Compare response quality, speed and cost across models using representative tasks and agreed scoring rules. | Medium | M25-F03 |
| [25.08 Prompt efficiency](#feature-25-08) | Identify repeated instructions, suggest prompt changes and enable provider caching when supported and appropriate. | Medium | M25-F03 |

## Individual feature flows

The following feature specifications expand the parent journeys into the user-facing interaction and corresponding backend behavior. Each flow is a proposed implementation contract for the named source feature.

<a id="feature-25-01"></a>

### Feature 25.01 — Provider catalog

**Purpose and result.** Manage provider connections, customer-supplied API keys, approved local endpoints and model access by role.

**Actor.** Workspace AI administrator.

**Entry screen.** Settings > AI Models > Providers.

**Prerequisites.** Approved provider account, workspace admin and model policy.

**Priority and parent journey.** High · M25-F01.

**User-side journey and system behavior**

1. **Select supported provider, account type and endpoint settings.** Display capability requirements, permitted URL/account boundaries and required credentials.
2. **Authorize provider using protected connection reference and test model availability.** Vault key, verify access and discover supported model versions with scoped test request.
3. **Choose approved model catalog entries and role permissions.** Save configured provider/model references and expose eligible model choices to authorized agents/workflows.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select supported provider, account type and endpoint settings"] --> B["Authorize provider using protected connection reference and test model availability"]
    B --> C{"Provider model access and health verified?"}
    C -->|Yes| D["Enable model version in allowed catalog"]
    C -->|No| E["Keep provider inactive and correct credential/model"]
    E --> B
```

**Edge cases and recovery**

- **Provider API key revoked or model retired.** Mark availability degraded; block new model calls until renewal or approved replacement.
- **Custom local endpoint outside permitted network policy.** Reject setup and require approved destination; do not send credential or prompt.

**Acceptance criteria.** Only healthy explicitly approved model choices are available and secret is absent from graph/config display.

<a id="feature-25-02"></a>

### Feature 25.02 — Usage accounting

**Purpose and result.** Measure token use and cost per workflow, agent and department. Export reports with the model and pricing assumptions.

**Actor.** Finance reviewer and AI admin.

**Entry screen.** AI Models > Usage > Requests.

**Prerequisites.** Authorized ledger and provider usage records.

**Priority and parent journey.** High · M25-F02.

**User-side journey and system behavior**

1. **Filter by model, agent, workflow, team and period.** Load scoped model-call events including request identity, tokens and pricing version.
2. **Inspect individual request attempts and actual versus estimated charge.** Distinguish observed usage, estimated cost and unknown prices; preserve provider response/attempt evidence.
3. **Export reconciled totals for selected range.** Aggregate deduplicated ledger by logical request and separate billed attempts; show freshness and currency.

**Feature decision flow**

```mermaid
flowchart TD
    A["Filter by model, agent, workflow, team and period"] --> B["Inspect individual request attempts and actual versus estimated charge"]
    B --> C{"Pricing and usage evidence reconciled?"}
    C -->|Yes| D["Display actual/estimated labeled totals"]
    C -->|No| E["Mark pending/unknown and reconcile"]
    E --> B
```

**Edge cases and recovery**

- **Provider returns no token count.** Record unknown or documented estimate separately; avoid invented measured usage.
- **Retry after provider charges response failure.** Record each billed attempt, deduplicate receipt/usage event by stable provider/request ID.

**Acceptance criteria.** User can trace total charge to unique request attempts and unknown pricing is clearly marked.

<a id="feature-25-03"></a>

### Feature 25.03 — Budgets

**Purpose and result.** Set daily and monthly limits, notify owners near thresholds and enforce spending policy before launching work.

**Actor.** Workspace admin and agent supervisor.

**Entry screen.** AI Models > Budgets.

**Prerequisites.** Plan limits, authorized budget owner and local scope.

**Priority and parent journey.** High · M25-F02.

**User-side journey and system behavior**

1. **Create agent/workspace daily and monthly cap plus warning threshold.** Validate currency/period/role, effective dates and inherited limits; store versioned budget.
2. **Select policy on cap reached: pause, reject or request approval.** Display affected workflows, permitted override role and scope; validate approval path.
3. **Inspect usage progress or authorize eligible continuation.** Reserve/check budget atomically before calls, reconcile actual spend, record exception decision and enforce scope.

**Feature decision flow**

```mermaid
flowchart TD
    A["Create agent/workspace daily and monthly cap plus warning threshold"] --> B["Select policy on cap reached: pause, reject or request approval"]
    B --> C{"Available budget and policy allow call?"}
    C -->|Yes| D["Reserve and dispatch eligible request"]
    C -->|No| E["Block/pause and request authorized decision"]
    E --> B
```

**Edge cases and recovery**

- **Multiple tasks race for last budget.** Use atomic reservation against remaining allowance; reject or queue excess, never both spend reserved amount.
- **Provider cost unknown.** Apply chosen conservative policy and block new calls if cap compliance cannot be verified.

**Acceptance criteria.** Parallel calls cannot exceed configured reserved cap silently and approval is recorded before continuation.

<a id="feature-25-04"></a>

### Feature 25.04 — Intelligent routing

**Purpose and result.** Choose an eligible model using cost, latency, quality, balanced performance or privacy preferences.

**Actor.** AI admin and workflow builder.

**Entry screen.** AI Models > Routing rules.

**Prerequisites.** Allowed model catalog, known capabilities and task classification.

**Priority and parent journey.** High · M25-F01.

**User-side journey and system behavior**

1. **Select task type and permitted preferred models.** Filter by required capabilities, role, data class and policy; preview quality/cost factors.
2. **Configure routing criterion and priority.** Validate availability, model constraints and policy order; record routing rule revision.
3. **Test sample tasks and approve routing rule.** Run fixture, show selected model and reason, pin policy version for future calls.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select task type and permitted preferred models"] --> B["Configure routing criterion and priority"]
    B --> C{"Eligible model meets task and data policy?"}
    C -->|Yes| D["Route to selected model and record reason"]
    C -->|No| E["Reject or choose approved fallback"]
    E --> B
```

**Edge cases and recovery**

- **Two rules conflict or no model supports required output format.** Show policy conflict, require explicit priority/model selection.
- **Provider price changed since policy review.** Mark estimate stale and revalidate budget/eligibility before request.

**Acceptance criteria.** Routing result can be explained by explicit rule and no disallowed model receives request.

<a id="feature-25-05"></a>

### Feature 25.05 — Provider fallback

**Purpose and result.** Move requests to an approved alternative only when data handling rules, tool support and response format remain compatible.

**Actor.** AI admin and operator.

**Entry screen.** AI Models > Model fallback policy.

**Prerequisites.** Approved secondary provider and compatible model policy.

**Priority and parent journey.** High · M25-F01.

**User-side journey and system behavior**

1. **Select primary model and define failure conditions.** Classify retryable provider outage, throttle and capability mismatch; distinguish non-retry policy denial.
2. **Select backup model and validate data policy/budget.** Check equivalent output schema, allowed region/classification and spending limits; run fixture.
3. **Enable policy and monitor failed request outcome.** After eligible failure, route sanitized authorized request to approved fallback; log attempts and actual usage.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select primary model and define failure conditions"] --> B["Select backup model and validate data policy/budget"]
    B --> C{"Failure type eligible and fallback approved?"}
    C -->|Yes| D["Dispatch fallback and record lineage"]
    C -->|No| E["Hold failure for manual action"]
    E --> B
```

**Edge cases and recovery**

- **Primary returns syntactically invalid but billed response.** Record actual attempt, apply bounded repair/fallback policy and verify output; avoid duplicate logical tool effects.
- **Fallback would send restricted data.** Block fallback, show policy violation and escalate.

**Acceptance criteria.** Fallback occurs only for authorized eligible failures and model/request history shows both attempts.

<a id="feature-25-06"></a>

### Feature 25.06 — Data filtering

**Purpose and result.** Detect sensitive values and apply policy before provider submission. Refuse a request when no compliant route exists.

**Actor.** Workspace security owner and AI administrator.

**Entry screen.** AI Models > Data policies.

**Prerequisites.** Identified sensitive data categories and allowed model destinations.

**Priority and parent journey.** High · M25-F01.

**User-side journey and system behavior**

1. **Define fields/types requiring redaction, refusal or manual approval.** Validate scope and rule syntax, store policy draft and show sample classifications.
2. **Run sanitized preview against example prompts/doc inputs.** Apply detection and masking before provider call; report redacted tokens/category without exposing original content to unauthorized viewers.
3. **Approve policy and inspect blocked/allowed model request details.** Enforce current data/destination policy before each call, store minimized audit metadata.

**Feature decision flow**

```mermaid
flowchart TD
    A["Define fields/types requiring redaction, refusal or manual approval"] --> B["Run sanitized preview against example prompts/doc inputs"]
    B --> C{"Context permitted for selected model?"}
    C -->|Yes| D["Send filtered approved context"]
    C -->|No| E["Block or request approved data handling"]
    E --> B
```

**Edge cases and recovery**

- **Customer data appears in prompt free text.** Detect according to configured rules, redact/block before network dispatch; preserve permitted task context.
- **Policy changes while model work queued.** Recheck active rule at dispatch and invalidate cached authorization.

**Acceptance criteria.** A restricted sample is blocked or redacted before provider receives request, with traceable policy reason.

<a id="feature-25-07"></a>

### Feature 25.07 — Benchmarking

**Purpose and result.** Compare response quality, speed and cost across models using representative tasks and agreed scoring rules.

**Actor.** AI evaluator and admin.

**Entry screen.** AI Models > Benchmarks.

**Prerequisites.** Authorized fixture set, candidate models, defined score criteria and budget.

**Priority and parent journey.** Medium · M25-F03.

**User-side journey and system behavior**

1. **Select sanitized representative tasks and candidate models.** Pin dataset/model IDs, allowed task schema, expected output and exact evaluation criteria.
2. **Run controlled benchmark within reserved cost limits.** Capture actual success/failure, latency, tokens and provider billed attempts; preserve fixture consistency.
3. **Compare results and approve candidate policy update where justified.** Show quality, speed, cost and uncertainty; update only reviewed route/model config.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select sanitized representative tasks and candidate models"] --> B["Run controlled benchmark within reserved cost limits"]
    B --> C{"Candidate meets quality and cost criteria?"}
    C -->|Yes| D["Approve reviewed candidate version"]
    C -->|No| E["Retain current policy and investigate failures"]
    E --> B
```

**Edge cases and recovery**

- **Provider times out in benchmark.** Count failure and actual usage where known; avoid excluding bad cases from result.
- **Benchmark dataset changed between models.** Mark non-comparable run, require same pinned cases and re-evaluate.

**Acceptance criteria.** Model comparison includes failed cases, measured usage and exact dataset version before selection.

<a id="feature-25-08"></a>

### Feature 25.08 — Prompt efficiency

**Purpose and result.** Identify repeated instructions, suggest prompt changes and enable provider caching when supported and appropriate.

**Actor.** Prompt maintainer and AI admin.

**Entry screen.** AI Model usage > Prompt efficiency.

**Prerequisites.** Repeated prompt evidence, authorized prompt revisions and fixtures.

**Priority and parent journey.** Medium · M25-F03.

**User-side journey and system behavior**

1. **Inspect usage-heavy prompts and repeated context.** Identify recurring token patterns and link relevant model calls without exposing protected source data.
2. **Generate or manually suggest compact prompt variant.** Create proposed prompt revision, show before/after token estimate and expected behavior differences.
3. **Inspect provider prompt-cache eligibility and configure a scoped cache policy.** When supported by the approved provider, show cacheable static prompt portions, tenant/model/prompt-revision keys, TTL and invalidation rules. Cache only permitted context; never reuse customer-sensitive content across tenants.
4. **Run equivalent regression fixtures and accept eligible variant.** Check structured output, tool policy, accuracy, cached versus uncached responses and measured token cost; save approved revision rather than altering live prompts silently.

**Feature decision flow**

```mermaid
flowchart TD
    A["Inspect token-heavy prompt and context"] --> B["Propose compact revision and eligible scoped cache"]
    B --> C{"Regression quality and data policy pass?"}
    C -->|Yes| D["Compare measured cached and uncached cost"]
    D --> E{"Cost improvement verified?"}
    E -->|Yes| F["Adopt tested prompt and cache policy revision"]
    E -->|No| G["Retain existing configuration"]
    C -->|No| G
```

**Edge cases and recovery**

- **Shorter prompt removes required constraint.** Flag failing evaluation and block policy change.
- **Model/tokenizer estimate differs from actual.** Label estimates, compare provider-reported usage and use actual evidence.
- **Prompt or policy changes while a cached prefix exists.** Invalidate affected revision keys and measure new calls; never use another tenant’s cached context.

**Acceptance criteria.** Prompt optimization cannot be adopted if expected output/tool restrictions fail even when token count is reduced.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M25-F01 — Configure providers and model routing

![Functional flow diagram and primary screen wireframe for Configure providers and model routing](../assets/m25-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Provider catalog | Connect approved provider using organization or customer key. | Vault credential, validate model availability and capability with approved sample. |
| 2. Model routing | Set allowed model per task/agent/data class and preferred fallback. | Validate pricing availability, capability and data residency/handling requirements recorded by owner. |
| 3. Data policy | Set allowed sensitive categories and prompt filtering. | Store policy, apply redaction, block unapproved provider/context before transmission. |
| 4. Provider test | Run structured sample and simulate fallback. | Record quality, latency and usage; activate allowed policy version if valid. |

### Error and alternate path

- **Condition:** Fallback lacks capability, policy or permission.
- **Recovery:** Block request or use separately approved compatible model; record provider failure.

**Acceptance check.** A request containing restricted data cannot be sent to an unapproved provider.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/ai-models | List ai models |
| GET /v1/workspaces/{workspace_id}/ai-models/{id} | Get ai model |
| GET /v1/workspaces/{workspace_id}/model-routes | List model routes |
| POST /v1/workspaces/{workspace_id}/model-routes | Create model route |
| PATCH /v1/workspaces/{workspace_id}/model-routes/{id} | Update model route |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |
| PATCH /v1/workspaces/{workspace_id}/connections/{id} | Update connection |
| GET /v1/workspaces/{workspace_id}/prompts | List prompts |
| POST /v1/workspaces/{workspace_id}/prompts | Create prompt |
| POST /v1/workspaces/{workspace_id}/ai-drafts/{id}/apply | Apply a reviewed draft |

**Related target entities:** ai_models, model_routes, connections, model_calls, ai_drafts, prompts.

**Interface details still to define.**

- The model catalog exists; provider account authorization and provider-level lifecycle need detail.
- Model routes exist; policy versioning, sensitive-data rules and fallback constraints need agreement.

**Feature groups covered** — 25.01, 25.04, 25.05, 25.06.

## Flow M25-F02 — Meter requests and enforce budgets

![Functional flow diagram and primary screen wireframe for Meter requests and enforce budgets](../assets/m25-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Usage accounting | Inspect per-provider model, request and workflow totals. | Record request identity, tokens, cost if available, pricing version and actual/estimated source. |
| 2. Budget setup | Define daily/monthly agent or workspace spend and warnings. | Validate policy and limits, implement concurrency-safe reservation/check before request. |
| 3. Request dispatch | When eligible, submit model request and reconcile actual usage. | Reserve budget, reconcile provider returned tokens/cost and append recorded usage; release unused reservation. |
| 4. Budget alert | When threshold reached inspect and approve eligible action. | Stop or route for approval per policy; record decision and update usage report. |

### Error and alternate path

- **Condition:** Provider charges but response fails, price unavailable or concurrent budget pressure.
- **Recovery:** Reconcile actual known usage and hold further requests when policy lacks budget certainty.

**Acceptance check.** Retry does not duplicate logical event, and each billed provider attempt appears separately in accounting.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/prompts | List prompts |
| POST /v1/workspaces/{workspace_id}/prompts | Create prompt |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |
| GET /v1/workspaces/{workspace_id}/daily-metrics | List daily metrics |

**Related target entities:** model_calls, ai_drafts, prompts, usage_ledger, daily_metrics.

**Interface details still to define.**

- daily_metrics is the available aggregate domain; cost reconciliation and sparse-data rules need specification.
- incidents has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 25.02, 25.03.

## Flow M25-F03 — Benchmark and optimize prompts

![Functional flow diagram and primary screen wireframe for Benchmark and optimize prompts](../assets/m25-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Benchmark | Choose sanitized task fixtures and candidate approved models. | Pin dataset, model capabilities and budgets; run isolated quality checks. |
| 2. Comparison | Compare quality, latency and cost. | Calculate evidence-based metrics and confidence; retain failures and price gaps. |
| 3. Prompt efficiency | Inspect repeated prompts and choose proposed reduction. | Generate revisioned prompt variant with explicit expected outputs and test requirements. |
| 4. Review | Run regression cases, accept updated policy/prompt only if allowed. | Record comparison and activate reviewed version while preserving previous behavior. |

### Error and alternate path

- **Condition:** Cheaper variant reduces quality or model unavailable.
- **Recovery:** Reject variant and show observed tradeoff; retain approved prior configuration.

**Acceptance check.** Administrator can justify model switch using observed quality/cost and passing regression evidence.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/prompts | List prompts |
| POST /v1/workspaces/{workspace_id}/prompts | Create prompt |
| GET /v1/workspaces/{workspace_id}/model-benchmarks | List model benchmarks |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |

**Related target entities:** model_calls, ai_drafts, prompts, model_benchmarks, usage_ledger.

**Interface details still to define.**

- Benchmark fixtures and test outcomes exist; an agent-specific scoring contract is proposed.
- test-cases has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 25.07, 25.08.

## Rules, state and acceptance

- Meter actual model requests and distinguish estimates from charges. Provider fallback obeys approved data scope and capability, even during failures.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M25-F01 — A request containing restricted data cannot be sent to an unapproved provider.
- [ ] M25-F02 — Retry does not duplicate logical event, and each billed provider attempt appears separately in accounting.
- [ ] M25-F03 — Administrator can justify model switch using observed quality/cost and passing regression evidence.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 28](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 07 Connections & secrets, 13 AI gateway & generation, 14 Agents, tools & chat, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
