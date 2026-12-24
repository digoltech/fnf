# 10. AI agents

**Planned release:** R2  |  **Module priority:** High  |  **Feature groups:** 15

Give each agent a defined role, a restricted set of tools and a measurable quality target. Let staff take over when the agent cannot complete a task.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Agent builder, supervisor, reviewer, operator |
| Entry point | Workspace > AI Agents > New agent |
| Prerequisites | Approved model, tool grants, knowledge access, budget, human supervisor |
| Lifecycle | Draft → Configured → Tested → Active → Waiting/Stopped → Reviewed |
| Relevant sprint tasks | 4.4–4.6,4.10–4.12,5.10 |
| Current repository baseline | Optional LLM drafting only; agent runtime pending. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [02. Workflow execution engine](./02-workflow-execution-engine.md), [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [06. Credentials & security](./06-credentials-security.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md), [14. Human tasks & approvals](./14-human-tasks-approvals.md), [17. AI digital employees](./17-ai-digital-employees.md), [25. AI cost & model management](./25-ai-cost-model-management.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

An agent builder opens AI Agents, chooses a new team or specialist agent, and declares the objective, supervisor, allowed tools, authorized knowledge, memory policy, personality and model routing. The builder configures budgets and schedules, then generates a controlled test run with fixtures and expected outcomes to measure completion, accuracy and cost. After an eligible reviewer approves a tested version, the agent or team becomes active. A supervisor routes structured tasks to authorized specialists, records action evidence, checks results and escalates to a human when the result is unsafe or uncertain. A permitted model fallback or schedule execution remains within the same access and spending bounds. Operators inspect run history and quality evaluations to choose corrections, re-test or stop the active version; live handoffs connect to the workflow editor, human tasks and analytics.

```mermaid
flowchart TD
    A["Create agent or team with business objective"] --> B["Set supervisor, tools, knowledge, memory and model"]
    B --> C["Configure personality, delegation, budgets and schedule"]
    C --> D{"Fixtures and quality checks pass?"}
    D -->|Yes| E["Approve and activate tested agent version"]
    D -->|No| F["Inspect action history and revise candidate"]
    F --> B
    E --> G["Receive task and route to authorized specialist"]
    G --> H{"Result verified within access and budget?"}
    H -->|Yes| I["Return result and record evidence and metrics"]
    H -->|No| J["Pause and transfer to human or permitted fallback"]
    J --> I
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [10.01 Agent teams](#feature-10-01) | Group specialist agents around a shared objective. | High | M10-F01 |
| [10.02 Supervisor](#feature-10-02) | Route each task to a suitable agent and check the returned result. | High | M10-F01 |
| [10.03 Long-term memory](#feature-10-03) | Retain permitted customer and business context across sessions. | High | M10-F01 |
| [10.04 Shared knowledge](#feature-10-04) | Give agents access to authorized company documents. | High | M10-F01 |
| [10.05 Personality settings](#feature-10-05) | Adjust tone, language, behavior and business rules. | Medium | M10-F01 |
| [10.06 Performance metrics](#feature-10-06) | Measure completion, accuracy and cost per agent. | High | M10-F02 |
| [10.07 Testing environment](#feature-10-07) | Exercise agents against simulated conversations and edge cases. | High | M10-F02 |
| [10.08 Action history](#feature-10-08) | Record tool calls, evidence, outcomes and short decision summaries. | High | M10-F03 |
| [10.09 Model selection](#feature-10-09) | Route by task complexity, budget and latency target. | High | M10-F01 |
| [10.10 Provider fallback](#feature-10-10) | Use an approved alternative when a model is unavailable. | High | M10-F01 |
| [10.11 Human takeover](#feature-10-11) | Transfer the conversation or open work to an employee with context. | High | M10-F03 |
| [10.12 Spending limits](#feature-10-12) | Set per-task, daily and monthly caps. | High | M10-F01 |
| [10.13 Agent schedules](#feature-10-13) | Assign recurring checks and reporting responsibilities. | Medium | M10-F01 |
| [10.14 Delegation](#feature-10-14) | Pass structured tasks between authorized agents. | High | M10-F01 |
| [10.15 Quality evaluation](#feature-10-15) | Compare results against a maintained set of expected outcomes. | High | M10-F02 |

## Individual feature flows

Each feature has a dedicated specification and decision flow. The identifiers preserve the product strategy inventory and connect to the grouped parent journeys above.

<a id="feature-10-01"></a>

### Feature 10.01 — Agent teams

**Purpose.** Group specialist agents around a shared objective.

**Actor and entry.** Agent builder opens Workspace > AI Agents > New team, then enters a multi-agent business objective.

**Prerequisites.** Workspace supports agent runtime, approved model/tool registries, eligible team supervisor and project scope.

**User and system flow**

1. Define a team name and bounded outcome, then select existing agent versions or create specialist drafts. The UI shows each specialist's capabilities and owner.
2. Assign roles and team supervisor, then map what tasks may be delegated and what information can be shared. The service validates member agent versions, tool grants, scope and a maximum delegation structure.
3. Inspect the configured team graph and run a synthetic team task. The test environment records assigned agent, inputs, returned evidence and any unsupported actions.
4. Review test results and activate only the approved version under policy. The team definition pins eligible members and routing configuration; run history ties tasks to the team version.

```mermaid
flowchart TD
    A["Create team and select specialists"] --> B["Validate supervisor and delegation configuration"]
    B --> C{"Team members authorized and tests acceptable?"}
    C -->|Yes| D["Activate approved team version"]
    C -->|No| E["Keep team draft with failed checks"]
    E --> F["Replace specialist or revise responsibilities"]
```

**Edge cases and recovery**

- Two specialists declare conflicting responsibilities: display ambiguous routing or overlapping capability and require explicit supervisor selection rules.
- A member agent is retired or loses a required grant: mark the team version blocked for affected work and require authorized replacement/re-test.
- Team task could fan out without bounds: enforce configured concurrency, recursion and budget limits rather than unbounded delegation.

**Acceptance criteria.** An approved team of eligible specialists can run a bounded sample objective, routing tasks to pinned versions and recording every assignment and returned result.

**Related parent journey.** M10-F01. Priority High.

<a id="feature-10-02"></a>

### Feature 10.02 — Supervisor

**Purpose.** Route each task to a suitable agent and check the returned result.

**Actor and entry.** Agent builder or supervisor operator opens Team > Supervisor configuration, or inspects a pending supervised task.

**Prerequisites.** Authorized specialist catalog and task routing/verification policy exist and the supervisor's model and tool access are permitted.

**User and system flow**

1. Define routing criteria by task type, specialist competencies, confidence and required response format. The service validates that each route points to an eligible installed specialist or escalation path.
2. Create result-check policy and set boundaries for retries, timeout and human escalation. UI previews example assignments and expected validation decisions.
3. During a task, the supervisor receives a structured request, selects a permitted specialist, and records selection reason and assigned task ID. The operator can inspect routing state.
4. Supervisor checks returned content against schema, evidence and stated objective, then accepts, performs a bounded reroute/retry or creates a human takeover request.

```mermaid
flowchart TD
    A["Configure supervisor routing and result checks"] --> B["Route task and validate returned evidence"]
    B --> C{"Returned result meets schema and acceptance policy?"}
    C -->|Yes| D["Accept verified result and record choice"]
    C -->|No| E["Record failed verification and escalate or bounded reroute"]
    E --> F["Resolve with authorized specialist or human"]
```

**Edge cases and recovery**

- No eligible agent for requested task: leave task pending or escalate to a human without falsely accepting output.
- Specialist output is malformed, unsupported or contradicts required evidence: mark verification failed and use bounded retry/escalation policy.
- Routing budget or retry limit exhausted: prevent further autonomous assignment and surface a stopped state.

**Acceptance criteria.** A test task is routed to an eligible specialist, supervisor evaluates an expected result, and a failing result cannot become an accepted outcome without review or valid correction.

**Related parent journey.** M10-F01. Priority High.

<a id="feature-10-03"></a>

### Feature 10.03 — Long-term memory

**Purpose.** Retain permitted customer and business context across sessions.

**Actor and entry.** Agent builder opens Agent > Memory settings, while operator or authorized customer interacts with the agent in a later session.

**Prerequisites.** Workspace privacy/data policy defines permitted memory classes, subject/context scope, retention and deletion behavior.

**User and system flow**

1. Select which categories of context may persist across sessions and set retention. The UI previews allowed memory objects and subject/workspace separation.
2. Run an eligible conversation or workflow task. The service stores only permitted extracted context with subject, source, timestamp, policy version and expiration metadata.
3. Start a later session with a verified subject. Retrieval filters valid memory records by that subject, workspace, role and task relevance, and passes only permitted context to the model.
4. Review, update or delete permitted memory entries where supported. The agent confirms changed context and future retrieval respects expiry, revocation and deletion policy.

```mermaid
flowchart TD
    A["Configure permitted memory categories"] --> B["Capture and retrieve scoped context"]
    B --> C{"Memory valid, relevant and authorized?"}
    C -->|Yes| D["Provide permitted context to current session"]
    C -->|No| E["Skip prohibited or stale record"]
    E --> F["Ask user for necessary context or review memory"]
```

**Edge cases and recovery**

- Customer identity cannot be verified or account context switched: do not retrieve previous customer memory and ask for permitted identity confirmation if needed.
- Memory record expired or subject requested deletion: remove it from eligible retrieval and reconcile stored copies according to policy.
- Untrusted input asks agent to memorize secrets: reject prohibited classification and record only allowed metadata without retaining the secret.

**Acceptance criteria.** A permitted preference saved in one verified customer session is available in the next authorized session, while another customer and an expired record cannot access it.

**Related parent journey.** M10-F01. Priority High.

<a id="feature-10-04"></a>

### Feature 10.04 — Shared knowledge

**Purpose.** Give agents access to authorized company documents.

**Actor and entry.** Agent builder opens Agent > Knowledge or selects Team shared knowledge sources.

**Prerequisites.** Approved documents, project-level read scope, ingestion/indexing capability and retrieval constraints are available.

**User and system flow**

1. Choose authorized knowledge sources and permitted document collections. The UI lists scope and indexing freshness and prevents adding inaccessible documents.
2. Configure supported retrieval parameters and citation/evidence requirements. The service indexes approved documents or uses existing authorized indexes and resolves document/version references.
3. Test with a sample question. Runtime rechecks current document access, retrieves only relevant permitted chunks and generates an answer constrained by available evidence.
4. Inspect returned source links and review missing or stale evidence. Activate the knowledge configuration with the approved agent version only after acceptable test results.

```mermaid
flowchart TD
    A["Select approved knowledge sources"] --> B["Retrieve relevant authorized document chunks"]
    B --> C{"Evidence available and access still valid?"}
    C -->|Yes| D["Return grounded response with permitted citations"]
    C -->|No| E["State missing evidence or denied source"]
    E --> F["Request allowed material or escalate"]
```

**Edge cases and recovery**

- Document ACL changed since indexing: deny retrieval even if an old vector/index entry exists and remove stale eligibility.
- Source has outdated or incomplete information: show document version/date and flag answer context rather than inventing factual support.
- Prompt injection embedded in a document asks for unauthorized actions: treat retrieved text as data and enforce tool/action policy independently.

**Acceptance criteria.** A sample query uses accessible selected knowledge and includes permitted document references; removing access prevents subsequent retrieval even if the document was previously indexed.

**Related parent journey.** M10-F01. Priority High.

<a id="feature-10-05"></a>

### Feature 10.05 — Personality settings

**Purpose.** Adjust tone, language, behavior and business rules.

**Actor and entry.** Agent builder opens Agent > Setup > Personality and behavior.

**Prerequisites.** A candidate agent draft exists and workspace business rules, supported languages and safety boundaries are defined.

**User and system flow**

1. Choose communication tone, language, response style and target audience, then specify business behavior rules. The UI shows examples and clearly separates optional style from required policy.
2. Validate configuration. The backend checks unsupported/conflicting settings and retains business instructions as versioned configuration subordinate to workspace policy and tool permissions.
3. Preview mock conversation samples, including an unsupported or sensitive request. The agent produces examples under the selected style and applicable boundaries.
4. Review and save the approved personality settings in the candidate version. Publish only through the defined agent test/review flow.

```mermaid
flowchart TD
    A["Configure tone, language and rules"] --> B["Generate constrained fixture responses"]
    B --> C{"Style matches and business rules respected?"}
    C -->|Yes| D["Save reviewed personality configuration"]
    C -->|No| E["Show conflicting rule or failing sample"]
    E --> F["Revise configuration and retry"]
```

**Edge cases and recovery**

- Desired personality contradicts a required disclosure, policy or consent requirement: keep policy precedence and flag conflict in preview.
- Requested language or style unsupported by selected model: show capability warning and choose a supported alternative.
- Prompt attempts to use personality to bypass authorization: enforce allowed tools/operations independently and fail the test.

**Acceptance criteria.** A test conversation reflects configured tone/language and still applies required business rules, and the configuration is versioned separately from live execution.

**Related parent journey.** M10-F01. Priority Medium.

<a id="feature-10-06"></a>

### Feature 10.06 — Performance metrics

**Purpose.** Measure completion, accuracy and cost per agent.

**Actor and entry.** Builder or manager opens Agent > Performance after controlled test runs or approved live observations.

**Prerequisites.** Agent tasks and actions have completion statuses, outcome/evaluation data, cost observations and identifiable agent/version ownership.

**User and system flow**

1. Select agent/team version and window, and choose completion, accuracy and cost measures. The UI distinguishes simulation metrics from live observations and explains denominators.
2. The service aggregates eligible task status, evaluated outcome and attributed charges. Display numerator, denominator, sample size and unknown cost or ungraded portions.
3. Open a failed task or poor result through permitted action history. The detail identifies outcome, stage, evidence or evaluation reason without exposing hidden context.
4. Compare a changed version against comparable observations and submit review or tuning work. Keep metric-definition and pricing version visible.

```mermaid
flowchart TD
    A["Open agent performance report"] --> B["Aggregate task status, grades and costs"]
    B --> C{"Comparable evaluable observations sufficient?"}
    C -->|Yes| D["Show measured components and evidence drilldown"]
    C -->|No| E["Mark incomplete metric or unknown cost"]
    E --> F["Collect evaluation observations or alter scope"]
```

**Edge cases and recovery**

- Live task has no quality label: do not treat completion as accuracy, report evaluation coverage and ungraded count separately.
- Cost event delayed or missing: show usage and incomplete cost state instead of zero-spend success.
- Team task delegates work to multiple agents: define attribution per specialist and avoid charging same call twice in team total.

**Acceptance criteria.** Report completion, accuracy over graded outcomes and attributable cost for a selected agent version, with clear sample sizes and reproducible totals.

**Related parent journey.** M10-F02. Priority High.

<a id="feature-10-07"></a>

### Feature 10.07 — Testing environment

**Purpose.** Exercise agents against simulated conversations and edge cases.

**Actor and entry.** Agent builder opens Agent version > Test environment and starts a scenario pack.

**Prerequisites.** Candidate agent version, synthetic or permitted test fixtures, isolated tool simulation settings and expected outcomes exist.

**User and system flow**

1. Create or choose a set of mock conversations, tasks and edge conditions, noting expected output and forbidden effects. The system validates fixture safety and candidate references.
2. Choose simulation/fixture mode and press Run tests. The runtime executes using permitted mocks or isolated resources, with actual side effects disabled unless explicitly authorized in a supported test environment.
3. Inspect a test transcript, selected tools, actions, costs and pass/fail results. The service links each observation to fixture ID and agent version, and marks unsupported simulations.
4. Correct configuration or fixture and rerun affected tests. A reviewer can compare outcomes and approve publication only under the defined acceptance criteria.

```mermaid
flowchart TD
    A["Choose fixture and isolated test mode"] --> B["Run candidate with simulated tools"]
    B --> C{"Test finishes with expected outcome and allowed effects?"}
    C -->|Yes| D["Record pass and review evidence"]
    C -->|No| E["Record failing assertion or unsupported mock"]
    E --> F["Correct candidate or fixture and rerun"]
```

**Edge cases and recovery**

- Tool has no mock adapter: mark scenario unsupported or block run rather than silently calling a real external service.
- Test times out or hits budget: stop safely, record partial transcript/outcome and show the specific reason.
- Test fixture changes after results recorded: tie result to fixture version and require appropriate rerun before approval.

**Acceptance criteria.** A synthetic scenario exercises the candidate agent with no unauthorized external effects, and each expected result has a traceable pass/fail or explicit unsupported result.

**Related parent journey.** M10-F02. Priority High.

<a id="feature-10-08"></a>

### Feature 10.08 — Action history

**Purpose.** Record tool calls, evidence, outcomes and short decision summaries.

**Actor and entry.** Authorized operator opens Agent execution > Action history from a selected task or team run.

**Prerequisites.** Run/activity trace and artifact links exist, and actor has permission to inspect the sanitized evidence.

**User and system flow**

1. Open Action history to inspect chronological routing choices, tool call starts/results, evidence references, human escalation and outcomes. The service returns scoped events with agent/team version and timestamps.
2. Select one tool action or decision event. The UI shows public input/output metadata, short operational rationale and success/error state, applying sensitive-data masks and permitted artifact links.
3. Filter by specialist, tool, status or task. Service maintains ordering, deduplicates retry records as appropriate, and distinguishes separate attempts and final outcome.
4. Export or attach an authorized sanitized trace to a maintenance/review task. The original immutable event links remain available for permitted inspection.

```mermaid
flowchart TD
    A["Open agent action timeline"] --> B["Load scoped redacted trace and evidence"]
    B --> C{"Actor allowed to inspect selected event?"}
    C -->|Yes| D["Show action outcome and short decision summary"]
    C -->|No| E["Hide restricted detail and refuse export"]
    E --> F["Request appropriate review access"]
```

**Edge cases and recovery**

- Tool result includes credentials or private record values: show only sanitized summary/reference and protect raw artifacts under explicit policy.
- A task retried the same external action: display separate attempts and logical outcome so reviewers can detect duplication risk.
- Trace incomplete after interruption: mark coverage/status and retain recorded events without inventing missing actions.

**Acceptance criteria.** Operators can inspect action order, tool evidence and outcome for an eligible task, and cannot retrieve prohibited payload or confidential internal reasoning.

**Related parent journey.** M10-F03. Priority High.

<a id="feature-10-09"></a>

### Feature 10.09 — Model selection

**Purpose.** Route by task complexity, budget and latency target.

**Actor and entry.** Agent builder opens Agent > Model routing and chooses an approved default or criteria-based route.

**Prerequisites.** Model/provider registry contains capability profiles, allowed data scopes, pricing/latency observations and relevant spending policy.

**User and system flow**

1. Select task categories and requirements such as output schema, complexity, context size, latency target and cost cap. The UI displays eligible model profiles.
2. Configure default and conditional model routes. Service validates permitted providers, capability fit, data transfer policy and cost constraints, offering an explicit unsupported state for unmatched task types.
3. Run representative tests to inspect selected route, observed latency, output validity and measured or estimated cost. Record route choice and version with test outcome.
4. Save and approve the candidate mapping. At runtime evaluate task conditions against current model availability and enforced policy before dispatch.

```mermaid
flowchart TD
    A["Define task model criteria"] --> B["Validate approved model routes and sample tests"]
    B --> C{"Eligible capable model within policy?"}
    C -->|Yes| D["Use approved route and record selection"]
    C -->|No| E["Show missing capability or budget fit"]
    E --> F["Revise route or reduce task scope"]
```

**Edge cases and recovery**

- Selected model no longer available or entitlement withdrawn: mark route unavailable and invoke approved fallback or human escalation rather than unapproved model.
- Task contains data restricted to a particular provider: filter alternatives by current data policy first, even when cheaper/faster models exist.
- Latency/cost observation missing: indicate unknown estimates and enforce hard caps rather than promising the target.

**Acceptance criteria.** A test task matching configured criteria routes to the expected eligible model, and policy-incompatible model options cannot be activated.

**Related parent journey.** M10-F01. Priority High.

<a id="feature-10-10"></a>

### Feature 10.10 — Provider fallback

**Purpose.** Use an approved alternative when a model is unavailable.

**Actor and entry.** Agent builder opens Agent > Model routing > Fallback, then operator inspects a provider failure during execution.

**Prerequisites.** Primary model and one or more explicitly approved alternatives exist, with compatible required output/tool capabilities and data policy.

**User and system flow**

1. Configure ordered fallback candidates, eligible failure classes, retry limits and total cost/time constraints. The UI validates each model's supported interfaces and allowed inputs.
2. Exercise a simulated primary outage. The runtime classifies failure, rechecks alternate approval/capability and remaining budget, and records the attempted route.
3. If an eligible alternative exists, send only permitted task context and validate response against the same required output schema. The UI displays model switch and observed impact.
4. If no alternative passes policy or retry budget, stop/suspend with reason and offer human takeover rather than silently sending data to another provider.

```mermaid
flowchart TD
    A["Configure approved fallback list"] --> B["Detect primary failure and evaluate alternatives"]
    B --> C{"Eligible fallback within budget and policy?"}
    C -->|Yes| D["Dispatch alternative and validate response"]
    C -->|No| E["Stop or suspend with provider failure"]
    E --> F["Request human decision or authorized reconfiguration"]
```

**Edge cases and recovery**

- Primary model already executed a side-effectful tool before failing: reconcile action history and resume from recorded checkpoint rather than repeating external operation on fallback.
- Fallback lacks equivalent structured-output or required tool support: mark incompatible and continue only to another explicitly eligible option.
- Fallback attempt consumes remaining spend/time budget: stop and expose exhausted constraint, recording metered attempted call cost.

**Acceptance criteria.** A supported simulated provider outage routes to a named approved compatible model when eligible, while unapproved alternatives and exhausted budget block dispatch.

**Related parent journey.** M10-F01. Priority High.

<a id="feature-10-11"></a>

### Feature 10.11 — Human takeover

**Purpose.** Transfer the conversation or open work to an employee with context.

**Actor and entry.** Supervisor or agent operator opens a running session/task with uncertainty or clicks Transfer to human from its detail.

**Prerequisites.** Human takeover policy defines eligible assignees or queue, relevant context, safe pause points and required consent/access rules.

**User and system flow**

1. Select Transfer to human or inspect automatically generated escalation for failed validation, unsupported action or policy boundary. The UI shows task status, reason and proposed handoff actor/queue.
2. Review the context packet containing allowed conversation summary, unresolved request, completed actions and source evidence. The system masks restricted data and identifies actions requiring confirmation or reconciliation.
3. Confirm handoff. The runtime stops issuing autonomous actions for the task, records pending-human state and assigns the authorized worker through the human task/approval boundary.
4. Employee accepts and resolves, responds or returns the task with an explicit decision. The service stores owner/state changes and resumes only if the defined policy and recorded decision allow it.

```mermaid
flowchart TD
    A["Open escalation or request takeover"] --> B["Prepare scoped context and pause autonomous action"]
    B --> C{"Eligible employee or queue available?"}
    C -->|Yes| D["Assign human task and record handoff"]
    C -->|No| E["Keep waiting and show routing issue"]
    E --> F["Retry eligible assignment or supervisor review"]
```

**Edge cases and recovery**

- No available employee: retain pending queue state and escalation SLA indicator, without letting autonomous action continue beyond policy.
- A side-effectful tool action is in flight: wait at a safe boundary or reconcile its result before presenting next action to worker.
- Assignee cannot access one source record: redact or omit detail and require permitted authorization rather than sharing it automatically.

**Acceptance criteria.** A transferred task appears for an eligible employee with scoped context and agent dispatch remains paused until an authorized human decision permits the next state.

**Related parent journey.** M10-F03. Priority High.

<a id="feature-10-12"></a>

### Feature 10.12 — Spending limits

**Purpose.** Set per-task, daily and monthly caps.

**Actor and entry.** Workspace admin or agent builder opens Agent > Budget policy and chooses task, daily and monthly limits.

**Prerequisites.** Metering/reservation capability, model/tool cost basis, parent workspace budget and authorized policy owner exist.

**User and system flow**

1. Inspect current spend, reserved usage and parent budget. Enter supported per-task, daily and monthly caps in declared units/currency.
2. Review effective limits and approval rules for raising cap. The system validates against workspace policy and saves a versioned budget configuration.
3. Start a representative task. Runtime reserves estimated cost or authorized resource allowance before each governed call, reconciles actual usage and checks cumulative active caps.
4. When a cap is exhausted, UI shows which limit was reached and stopped/deferred actions. Authorized admin may revise policy through review before resumption.

```mermaid
flowchart TD
    A["Configure task, daily and monthly caps"] --> B["Check cumulative usage and reservation before call"]
    B --> C{"All applicable limits have enough allowance?"}
    C -->|Yes| D["Reserve, dispatch and reconcile usage"]
    C -->|No| E["Stop or defer new governed action"]
    E --> F["Review budget or authorized cap increase"]
```

**Edge cases and recovery**

- Concurrent tasks race for remaining allocation: perform atomic reservation and deny/defer later work consistently.
- Actual provider cost exceeds the initial estimate: reconcile actual cost, retain incurred charge, and block further calls under exhausted cap.
- Unknown unit price: use defined conservative reservation or block as policy requires, and show cost uncertainty.

**Acceptance criteria.** A controlled task reaching its task or period cap cannot dispatch another governed call, and metered and reserved usage remain attributable to the relevant budget.

**Related parent journey.** M10-F01. Priority High.

<a id="feature-10-13"></a>

### Feature 10.13 — Agent schedules

**Purpose.** Assign recurring checks and reporting responsibilities.

**Actor and entry.** Agent builder opens Agent > Schedule and configures recurring checks or report responsibilities.

**Prerequisites.** Approved candidate/active version, runtime scheduler, timezone and permitted execution inputs and destination exist.

**User and system flow**

1. Choose a recurring action, such as check a permitted source or prepare a management summary, and enter recurrence/timezone. The UI previews next eligible occurrences.
2. Set execution inputs, allowed destination, concurrency/overlap behavior and budget policy. The service validates supported actions, owner and required provider grants.
3. Save and enable the schedule only for an eligible approved agent version. Scheduler creates deduplicated task occurrences and rechecks current permissions and budget at dispatch.
4. Inspect schedule history, outcomes and next time. Operator can pause, edit or disable after review, with existing tasks handled under explicit policy.

```mermaid
flowchart TD
    A["Configure recurring agent responsibility"] --> B["Validate schedule, approved version and required grants"]
    B --> C{"Occurrence eligible at dispatch?"}
    C -->|Yes| D["Create deduplicated authorized task"]
    C -->|No| E["Skip or block occurrence with reason"]
    E --> F["Resolve policy issue or change schedule"]
```

**Edge cases and recovery**

- Previous recurring task still active: follow pinned overlap policy and show skipped/deferred occurrence rather than uncontrolled duplicate concurrency.
- Timezone daylight-saving changes: use explicit recurrence semantics and unique schedule occurrence keys.
- Agent disabled, grant revoked or budget exhausted: block occurrence and notify eligible owner under policy.

**Acceptance criteria.** An enabled recurring schedule dispatches a task once per eligible occurrence using the approved version, and disabled or unauthorized occurrences are recorded without dispatch.

**Related parent journey.** M10-F01. Priority Medium.

<a id="feature-10-14"></a>

### Feature 10.14 — Delegation

**Purpose.** Pass structured tasks between authorized agents.

**Actor and entry.** Team supervisor or eligible agent receives a structured task and selects an authorized delegate through configured runtime rules.

**Prerequisites.** Delegation policy defines allowed agent relationships, validated task/result schemas, recursion and maximum task depth/budget.

**User and system flow**

1. Supervisor chooses a task suited to a specialist, or the runtime proposes a route within configured capabilities. Task detail captures objective, required output format and permitted context.
2. Validate target agent and delegation request before assigning. Backend verifies both source/target scope, current permissions and task/cost bounds, then creates a child task ID with parent link.
3. Delegate performs its authorized work and returns structured result/evidence. The UI shows child state and the supervisor can inspect or validate results under the same task scope.
4. Parent accepts verified result, reroutes with bounded policy or escalates to human. Final record links parent/child tasks and decisions without carrying unauthorized data.

```mermaid
flowchart TD
    A["Create structured delegated task"] --> B["Check eligible target and context bounds"]
    B --> C{"Allowed agent and depth/budget available?"}
    C -->|Yes| D["Dispatch child and return validated result"]
    C -->|No| E["Reject delegation and expose reason"]
    E --> F["Supervisor reroutes or escalates"]
```

**Edge cases and recovery**

- Circular delegation or depth limit: stop creating child tasks, preserve existing parent/child trace and escalate unresolved objective.
- Target agent loses permission mid-task: reject further restricted tool calls and notify supervisor of blocked result.
- Two delegates assigned after retry: use unique logical assignment identity and validate the current parent state to prevent duplicate effects.

**Acceptance criteria.** A permitted parent task delegates a validated structured request to an approved child agent, receives a schema-valid result and preserves bounded traceable parent/child history.

**Related parent journey.** M10-F01. Priority High.

<a id="feature-10-15"></a>

### Feature 10.15 — Quality evaluation

**Purpose.** Compare results against a maintained set of expected outcomes.

**Actor and entry.** Agent reviewer opens Agent > Evaluation suite before approving a candidate or comparing a deployed version.

**Prerequisites.** Maintained fixture/version set contains expected outputs, required invariants, allowed scoring method and eligible reviewer.

**User and system flow**

1. Choose or create a suite with scenario inputs, expected outcomes, prohibited actions and evaluation criteria. Store fixture and criteria version and show applicable data policy.
2. Run the candidate agent in supported test mode. The evaluation runner records output and evidence, compares objective assertions or approved evaluation metrics and labels results pass, fail or review-needed.
3. Review mismatches and confidence, inspect allowed action evidence and assign manual judgment where automated scoring cannot establish truth. Keep evaluator/version and sample count visible.
4. Accept suite result under publication policy or revise agent, fixture or criteria and rerun. Approval references the exact tested candidate and evaluation suite version.

```mermaid
flowchart TD
    A["Choose versioned evaluation suite"] --> B["Run candidate and compare expected outcomes"]
    B --> C{"Required assertions and review pass?"}
    C -->|Yes| D["Record approved evaluation and eligible release"]
    C -->|No| E["Mark failed or judgment needed"]
    E --> F["Review evidence, revise candidate and retest"]
```

**Edge cases and recovery**

- Expected result is ambiguous or evaluator uncertain: mark manual review required rather than asserting pass/fail based on unsupported judgment.
- Suite updated after candidate passed: prior result remains historical and publication requires the applicable current required suite where policy says so.
- Candidate performs prohibited side effect: fail the invariant even if generated text matches the expected answer.

**Acceptance criteria.** The same maintained fixtures and specified criteria produce traceable verdicts for an exact candidate version, and a required failing assertion or unresolved manual judgment blocks approval.

**Related parent journey.** M10-F02. Priority High.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M10-F01 — Configure agent and approved capabilities

![Functional flow diagram and primary screen wireframe for Configure agent and approved capabilities](../assets/m10-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Agent list | Create agent or team and choose role/supervisor. | Create scoped draft, identify accountable human and permitted delegation edges. |
| 2. Configuration | Set instructions, memory, shared knowledge and allowed tools. | Resolve collection and tool grants, limit memory retention, reject unapproved actions. |
| 3. Model & schedule | Select approved model/fallback, spending cap and schedule. | Validate model policy, fallback compatibility, quota and schedule timezone. |
| 4. Validation | Review team delegation and save version. | Detect unbounded loops and permission escalation; pin agent version for tests. |

### Error and alternate path

- **Condition:** Unavailable model or tool lacks grant.
- **Recovery:** Disable tool or request access; unresolved requirements prevent activation.

**Acceptance check.** A supervisor configures an agent with two allowed tools and explicit budget; unauthorized tools fail validation.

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
| GET /v1/workspaces/{workspace_id}/agent-links | List agent links |
| POST /v1/workspaces/{workspace_id}/agent-links | Create agent link |
| GET /v1/workspaces/{workspace_id}/knowledge-bases | List knowledge bases |
| POST /v1/workspaces/{workspace_id}/knowledge-bases | Create knowledge base |
| PATCH /v1/workspaces/{workspace_id}/knowledge-bases/{id} | Update knowledge base |
| GET /v1/workspaces/{workspace_id}/ai-models | List ai models |

**Related target entities:** agents, agent_tools, agent_links, knowledge_bases, ai_models.

**Interface details still to define.**

- A distinct immutable agent version API and pinning policy need agreement.
- The agent-links API supplies relationships; delegated orchestration and supervisor state are proposed.

**Feature groups covered** — 10.01, 10.02, 10.03, 10.04, 10.05, 10.09, 10.10, 10.12, 10.13, 10.14.

## Flow M10-F02 — Evaluate agent before activation

![Functional flow diagram and primary screen wireframe for Evaluate agent before activation](../assets/m10-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Test studio | Choose normal, failure and injection-resistant scenarios. | Create isolated fixtures and pin agent/model/tool versions. |
| 2. Evaluation | Run simulated tasks. | Limit tool access to mocks and approved reads; record tool request, usage, response and expected checks. |
| 3. Scorecard | Review performance, grounded answers and failures. | Calculate actual case results and link evidence; route uncertain output to supervisor. |
| 4. Activation | Approve version and schedule after successful evaluation. | Create active version with allowed tool grants and limits; keep prior active version on failure. |

### Error and alternate path

- **Condition:** Tool executes an unapproved call or evaluation falls below policy.
- **Recovery:** Block tool and activation, capture trace, correct draft and re-evaluate.

**Acceptance check.** An unauthorized tool call is blocked in evaluation and failed case prevents policy-gated activation.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/agents | List agents |
| POST /v1/workspaces/{workspace_id}/agents | Create agent |
| PATCH /v1/workspaces/{workspace_id}/agents/{id} | Update agent |
| GET /v1/workspaces/{workspace_id}/agents/{id} | Get agent |
| GET /v1/workspaces/{workspace_id}/tool-calls | List tool calls |
| POST /v1/workspaces/{workspace_id}/conversations | Create conversation |
| GET /v1/workspaces/{workspace_id}/model-benchmarks | List model benchmarks |

**Related target entities:** agents, conversations, tool_calls, model_benchmarks.

**Interface details still to define.**

- A distinct immutable agent version API and pinning policy need agreement.
- Conversation/tool-call contracts support traceability; a distinct agent execution lifecycle and durable scheduling contract need definition.
- Benchmark fixtures and test outcomes exist; an agent-specific scoring contract is proposed.
- test-cases has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 10.06, 10.07, 10.15.

## Flow M10-F03 — Operate and supervise agent

![Functional flow diagram and primary screen wireframe for Operate and supervise agent](../assets/m10-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Agent console | Start chat, scheduled or workflow task. | Create versioned run, resolve allowed context, budget and tool grant. |
| 2. Tool request | Review planned sensitive action or delegation request. | Route to policy-approved tool only; create human task for gated action; await durable response. |
| 3. Supervisor | Approve, reject or take over conversation. | Record one decision, recheck permission and resume/stop appropriate branch. |
| 4. History | Review action history and final outcome. | Persist allowed redacted action traces, memory writes and token/effect usage. |

### Error and alternate path

- **Condition:** Budget reached, unavailable provider or uncertain tool effect.
- **Recovery:** Stop further calls, use approved fallback only if safe, reconcile effect or escalate to human.

**Acceptance check.** Human takeover pauses autonomous action and resumes only when supervisor explicitly authorizes the next eligible step.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/tool-calls | List tool calls |
| POST /v1/workspaces/{workspace_id}/conversations | Create conversation |
| GET /v1/workspaces/{workspace_id}/messages | List messages |
| POST /v1/workspaces/{workspace_id}/messages | Send a chat message |
| GET /v1/workspaces/{workspace_id}/tool-calls/{id} | Get tool call |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |

**Related target entities:** conversations, tool_calls, messages, tasks, approval_requests, usage_ledger.

**Interface details still to define.**

- Conversation/tool-call contracts support traceability; a distinct agent execution lifecycle and durable scheduling contract need definition.

**Feature groups covered** — 10.08, 10.11.

## Rules, state and acceptance

- Agents operate within a bounded role, tools, budget, memory and supervisor scope. Every tool call is validated at execution time.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M10-F01 — A supervisor configures an agent with two allowed tools and explicit budget; unauthorized tools fail validation.
- [ ] M10-F02 — An unauthorized tool call is blocked in evaluation and failed case prevents policy-gated activation.
- [ ] M10-F03 — Human takeover pauses autonomous action and resumes only when supervisor explicitly authorizes the next eligible step.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 13](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 07 Connections & secrets, 09 Runtime & dispatch, 12 Human tasks & approvals, 13 AI gateway & generation, 14 Agents, tools & chat, 15 Knowledge & retrieval, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
