# 11. Automation discovery & process mining

**Planned release:** R4  |  **Module priority:** Very High  |  **Feature groups:** 8

Identify repetitive work and estimate its value before committing to a build. Start with a process owner and a defined business question.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Process owner, business analyst, automation consultant |
| Entry point | Workspace > Discovery > New study |
| Prerequisites | Defined business question, approved evidence and process owner |
| Lifecycle | Study draft → Evidence collected → Analyzed → Opportunity reviewed → Draft generated → Tracked |
| Relevant sprint tasks | 5.8; R4 process mining |
| Current repository baseline | No discovery UI; questionnaire is an initial sprint prototype. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [09. Analytics & reporting](./09-analytics-reporting.md), [16. Document intelligence & automation](./16-document-intelligence-automation.md), [27. Industry automation solutions](./27-industry-automation-solutions.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

A process owner opens Discovery and creates a study with a defined business question, departments, named owners, manual baseline and explicit evidence purpose. Study participants submit questionnaires and authorized observations. Analysts import permitted event logs, validate case identifiers and timestamps, then reconstruct repeated paths, handoffs and waiting periods. From the reconstructed process they inspect evidence-linked opportunities, score feasible automation candidates, and estimate expected time and cost savings with editable assumptions. The process owner reviews the recommendation and selects a candidate to create a workflow draft with unresolved questions, connector needs and evidence provenance. That draft hands off to the workflow builder and simulation lab. After rollout, the study compares observed outcomes with the recorded baseline and revisits recommendations as needed.

```mermaid
flowchart TD
    A["Create discovery study and define consented purpose"] --> B["Collect intake responses and authorized event evidence"]
    B --> C{"Case identifiers and evidence sufficient?"}
    C -->|Yes| D["Reconstruct process variants, queues and handoffs"]
    C -->|No| E["Correct mapping or request more permitted data"]
    E --> B
    D --> F["Identify opportunities and score feasibility"]
    F --> G["Estimate savings and owner reviews assumptions"]
    G --> H{"Owner selects candidate with sufficient evidence?"}
    H -->|Yes| I["Generate private workflow draft and hand off to testing"]
    H -->|No| F
    I --> J["Track rollout and compare actual results with baseline"]
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [11.01 Process intake](#feature-11-01) | Collect department questionnaires, process steps, owners, software inventory and recurring manual tasks. | High | M11-F01 |
| [11.02 Evidence collection](#feature-11-02) | Import authorized business event logs and optional email metadata. Record manual activities only with consent and a stated purpose. | High | M11-F01 |
| [11.03 Process reconstruction](#feature-11-03) | Group events by case, order them by time and identify repeated paths, long queues and handoff delays. | High | M11-F01 |
| [11.04 Opportunity analysis](#feature-11-04) | Detect repeated activity and bottlenecks. Recommend candidate automations with a link back to supporting evidence. | High | M11-F02 |
| [11.05 Feasibility scoring](#feature-11-05) | Rate available APIs, exceptions, access constraints and implementation complexity. Explain how each score was reached. | High | M11-F02 |
| [11.06 Value model](#feature-11-06) | Estimate hours and cost saved using frequency, observed time and expected automation coverage. Let owners correct assumptions. | High | M11-F02 |
| [11.07 Draft generation](#feature-11-07) | Turn a selected opportunity into a workflow draft and highlight unresolved accounts or missing information. | High | M11-F03 |
| [11.08 Improvement tracking](#feature-11-08) | Revisit recommendations after rollout and compare actual time saved with the baseline. | Medium | M11-F03 |

## Individual feature flows

Each feature has a dedicated specification and decision flow. The identifiers preserve the product strategy inventory and connect to the grouped parent journeys above.

<a id="feature-11-01"></a>

### Feature 11.01 — Process intake

**Purpose.** Collect department questionnaires, process steps, owners, software inventory and recurring manual tasks.

**Actor and entry.** Process owner or consultant opens Workspace > Discovery > New study, defines the business question, and sends or completes an approved process questionnaire.

**Prerequisites.** Workspace/project membership, declared study purpose, named process owner and eligible participants exist.

**User and system flow**

1. Create study with process name, departments, intended outcome, manual task inventory and evidence purpose. The backend initializes a draft study and records its responsible owner and source scope.
2. Add questionnaire fields for process steps, current software, recurring tasks, volumes, handoffs and manual exceptions. The UI previews questions and permits controlled participant assignment.
3. Participants submit authorized responses. The system validates required fields, tracks response provenance and displays a combined process intake summary with missing details.
4. Process owner reviews reported steps, reconciles contradictions and approves the intake baseline or requests clarification. Accepted study input enables evidence collection and later scoring.

```mermaid
flowchart TD
    A["Create discovery study"] --> B["Collect and summarize owner and participant responses"]
    B --> C{"Required process context confirmed?"}
    C -->|Yes| D["Approve intake baseline for evidence collection"]
    C -->|No| E["Flag missing or conflicting answers"]
    E --> F["Request clarification and update study"]
```

**Edge cases and recovery**

- Participants give contradictory processing times or step orders: show both sources and ask the process owner to document a reviewed baseline rather than averaging blindly.
- Sensitive information is entered in questionnaire fields: apply approved data handling and ask for redacted examples or restrict access.
- Participant invitation lacks permission: reject submission and preserve the authorized study context without exposing other responses.

**Acceptance criteria.** A study captures required process steps, owners, software and recurring tasks with response provenance, and cannot mark intake complete while mandatory questions are unresolved.

**Related parent journey.** M11-F01. Priority High.

<a id="feature-11-02"></a>

### Feature 11.02 — Evidence collection

**Purpose.** Import authorized business event logs and optional email metadata. Record manual activities only with consent and a stated purpose.

**Actor and entry.** Analyst opens Discovery study > Evidence > Import sources to add authorized logs, optional email metadata or explicitly consented manual-activity observations.

**Prerequisites.** Approved study purpose, evidence source authorization, allowed fields, retention/consent policy and target study access are established.

**User and system flow**

1. Choose source type and identify its evidence purpose and scope. The import UI presents eligible fields, acceptable identifiers and retention/consent requirements, explicitly excluding unauthorized content.
2. Upload or connect approved data and preview samples with sensitive values redacted. The ingestion service validates format, provenance and data policy before staging records.
3. Map event ID, case identifier, activity, timestamp and optional owner/department. The UI reports invalid rows, missing mappings and consent coverage where manual activity is involved.
4. Confirm eligible import. The service deduplicates recognized event keys, stores source/version metadata and accepted/rejected counts, and exposes reconstruction readiness.

```mermaid
flowchart TD
    A["Choose authorized evidence source"] --> B["Preview, map and validate permitted fields"]
    B --> C{"Consent and required event mappings valid?"}
    C -->|Yes| D["Import eligible events with provenance"]
    C -->|No| E["Reject or quarantine disallowed or malformed evidence"]
    E --> F["Correct source and confirm permissions"]
```

**Edge cases and recovery**

- Email metadata source includes body/content beyond approved scope: strip or reject unsupported fields before storage and report the excluded categories.
- Manual activity consent absent, revoked or purpose changed: stop collecting affected records and apply retention/removal policy to prior evidence.
- Malformed timestamps, duplicate events or incomplete case identifiers: show accepted/rejected row counts and prevent invalid records from contaminating reconstruction.

**Acceptance criteria.** An authorized source with a fixed set of valid/invalid events imports only eligible mapped data, retains provenance and shows duplicate/rejected counts without collecting unauthorized personal activity.

**Related parent journey.** M11-F01. Priority High.

<a id="feature-11-03"></a>

### Feature 11.03 — Process reconstruction

**Purpose.** Group events by case, order them by time and identify repeated paths, long queues and handoff delays.

**Actor and entry.** Analyst opens study > Process map after collecting eligible business-event data.

**Prerequisites.** Imported events have useful case keys, activity labels, comparable timestamp basis and accepted source/version references.

**User and system flow**

1. Choose event sources, case-key mapping and time window. The interface shows the included record counts and exclusions while the service checks ordering information.
2. Run reconstruction. The backend groups events by case, sorts by normalized timestamps and identifies repeated ordered paths, queues and handoff boundaries using declared mapping rules.
3. Open process map and variant list to inspect frequent pathways, unusual branches and wait-duration observations. Drill down to permitted case/event evidence rather than assuming all paths are equally common.
4. Compare reconstructed pathways to reviewed intake description. Record corrections to event mappings or known missing activities, then re-run or approve a version of the reconstructed process.

```mermaid
flowchart TD
    A["Select mapped event evidence"] --> B["Group cases and order activity events"]
    B --> C{"Evidence supports reliable path reconstruction?"}
    C -->|Yes| D["Show process variants and delay observations"]
    C -->|No| E["Flag unknown order or insufficient case data"]
    E --> F["Correct mapping and reconstruct again"]
```

**Edge cases and recovery**

- Events share indistinguishable timestamps: represent an uncertain ordering or use approved sequence metadata instead of inventing chronology.
- Missing start or end activity: identify incomplete cases and exclude unsupported duration calculations while retaining usable partial path evidence.
- Multiple software systems reuse case IDs: require a composite case identity or reviewed cross-source mapping to prevent mixing unrelated processes.

**Acceptance criteria.** Known ordered case fixtures reproduce their correct activity sequences, repeated variant counts and handoff observations, and malformed/incomplete records are disclosed.

**Related parent journey.** M11-F01. Priority High.

<a id="feature-11-04"></a>

### Feature 11.04 — Opportunity analysis

**Purpose.** Detect repeated activity and bottlenecks. Recommend candidate automations with a link back to supporting evidence.

**Actor and entry.** Business analyst opens Discovery study > Opportunities after approving a reconstructed or explicitly documented process baseline.

**Prerequisites.** The study has approved process structure or observations, with frequency/duration evidence and permission to inspect associated records.

**User and system flow**

1. Run candidate analysis for a selected process area and define criteria such as recurrence, avoidable handling, high queue time or error-prone transfers. The service evaluates eligible evidence under the stated method.
2. Review ranked recommendation cards with repeat patterns, likely automation opportunities and links to supporting observations. UI distinguishes observed bottlenecks from suggested automation hypotheses.
3. Open a candidate to inspect affected manual steps, exception patterns and potential handoffs. Correct misclassified evidence or dismiss nonviable suggestions with a reason.
4. Select candidate for feasibility scoring or defer it. The system records review status, source evidence references and explicitly unresolved questions.

```mermaid
flowchart TD
    A["Analyze repeated work and bottlenecks"] --> B["Generate evidence-linked candidates"]
    B --> C{"Candidate has adequate evidence and useful target?"}
    C -->|Yes| D["Send candidate to feasibility review"]
    C -->|No| E["Mark uncertain or dismissed with reason"]
    E --> F["Collect data or revise candidate criteria"]
```

**Edge cases and recovery**

- High observed wait belongs to mandatory human approval: identify potential scheduling/triage improvement rather than suggesting unsafe removal of a required control.
- Observed repeated sequence actually reflects duplicate logging: reconcile duplicate records and re-run analysis before recommending savings.
- Process is documented but lacks supporting observations: label candidate hypothesis and require owner confirmation rather than claiming measured bottleneck.

**Acceptance criteria.** Each accepted candidate links to identifiable steps and observations, and recommendations without adequate evidence remain clearly provisional.

**Related parent journey.** M11-F02. Priority High.

<a id="feature-11-05"></a>

### Feature 11.05 — Feasibility scoring

**Purpose.** Rate available APIs, exceptions, access constraints and implementation complexity. Explain how each score was reached.

**Actor and entry.** Process owner, consultant or integration specialist opens a candidate > Feasibility assessment from the Opportunities list.

**Prerequisites.** Selected candidate and its required systems/process exceptions are described, and capability and access evidence can be reviewed.

**User and system flow**

1. Open assessment rubric for connector/API availability, required permissions, exception frequency, business risk and implementation effort. The UI shows current evidence and unknown dimensions.
2. Inspect registry and approved connection capabilities, then fill or review scores with rationale for each dimension. The service stores the chosen rubric and linked evidence.
3. Review the aggregate score and blocker list. The system labels assumptions or missing evidence and surfaces required authorization/integration work instead of hiding blockers in an average.
4. Approve feasibility, mark conditional or defer, then hand off eligible candidate to value modeling. A later revision records changes to evidence and score methodology.

```mermaid
flowchart TD
    A["Open candidate feasibility rubric"] --> B["Assess API, exceptions, access and effort"]
    B --> C{"All mandatory feasibility conditions supported?"}
    C -->|Yes| D["Record eligible or conditional feasibility score"]
    C -->|No| E["Show blocked or unknown dimensions"]
    E --> F["Investigate connector and access requirements"]
```

**Edge cases and recovery**

- Provider API exists but required write operation or scope is unavailable: record a concrete blocker or alternative path and prevent claiming fully feasible status.
- Unreviewed third-party capability claim: mark evidence unverified and require scoped validation.
- Rare exceptions require human judgment even if common path automatable: model them explicitly and include the expected human handoff rather than scoring full automation.

**Acceptance criteria.** A feasibility assessment explains each score with source evidence and blocker, and missing required integration/access cannot be classified as fully ready without resolution.

**Related parent journey.** M11-F02. Priority High.

<a id="feature-11-06"></a>

### Feature 11.06 — Value model

**Purpose.** Estimate hours and cost saved using frequency, observed time and expected automation coverage. Let owners correct assumptions.

**Actor and entry.** Process owner or finance reviewer opens Discovery candidate > Value model.

**Prerequisites.** Frequency estimate, baseline handling time, expected automation coverage, cost assumptions and reporting period are defined or can be reviewed.

**User and system flow**

1. Enter or confirm task frequency, observed duration, manual intervention fraction, labor rate, automation/implementation cost and time window. The UI highlights measured inputs versus assumptions.
2. Compute projected avoided effort, expected labor value and net savings under the documented formula. Service validates consistent units, nonnegative volumes and normalizes only explicitly configured currencies/periods.
3. Adjust low/base/high scenarios or correct assumptions after owner review. Display the sensitivity of results to volume and coverage rather than only the headline number.
4. Save a reviewed value model version for future comparison to actual rollout results. The selected recommendation can proceed to draft generation with its baseline and limitations.

```mermaid
flowchart TD
    A["Open candidate value assumptions"] --> B["Calculate covered hours, costs and savings"]
    B --> C{"Baseline, coverage and costs valid?"}
    C -->|Yes| D["Save reviewed forecast and scenario range"]
    C -->|No| E["Show incomplete or invalid assumptions"]
    E --> F["Correct estimate and recalculate"]
```

**Edge cases and recovery**

- Coverage entered above 100 percent or negative frequency: reject invalid values and keep prior valid assumptions until correction.
- Observed manual time includes unrelated work or overlaps another candidate: identify overlap and adjust attribution rather than double count savings.
- Implementation or recurring external charges unknown: show partial value estimate and clearly flag missing cost basis.

**Acceptance criteria.** For 200 tasks at 15 observed minutes and 60 percent coverage, the model estimates 30 gross covered hours before stated interventions and costs, and the owner can revise assumptions with an attributable audit history.

**Related parent journey.** M11-F02. Priority High.

<a id="feature-11-07"></a>

### Feature 11.07 — Draft generation

**Purpose.** Turn a selected opportunity into a workflow draft and highlight unresolved accounts or missing information.

**Actor and entry.** Process owner opens a selected candidate > Generate workflow draft after reviewing process evidence, feasibility and value assumptions.

**Prerequisites.** The candidate has an approved or explicitly conditional decision, scoped evidence, allowed target project and eligible template/AI or deterministic workflow generation capability.

**User and system flow**

1. Select target project and review the candidate's recommended steps, triggers, actions, business rules and approved context for generation. The UI asks owner to resolve or acknowledge important gaps.
2. Request draft generation. The service constructs a graph from supported registry nodes/operations or a constrained proposal, preserving provenance and marking unresolved connectors, accounts and fields.
3. Inspect workflow preview and warnings. Correct suggested mappings or fill missing assumptions, but do not automatically authorize credentials or external actions from the study.
4. Create a private unactivated draft in the chosen project and open the workflow editor. Record the study/candidate and baseline references for later validation and improvement tracking.

```mermaid
flowchart TD
    A["Select reviewed discovery candidate"] --> B["Generate schema-constrained draft and warnings"]
    B --> C{"Draft structurally valid for target project?"}
    C -->|Yes| D["Create private draft and hand off to editor"]
    C -->|No| E["Preserve proposal with exact dependency issues"]
    E --> F["Correct assumptions or select supported operations"]
```

**Edge cases and recovery**

- Recommended action requires an unavailable connector or provider scope: keep it unresolved in an actionable draft warning or block creation of invalid graph instead of inserting fake operation.
- Selected target project lost permission: reject creation and allow a permitted project change, retaining the study recommendation.
- Repeated generation request or timeout: use request identity and display the already-created draft if committed rather than creating duplicate workflows.

**Acceptance criteria.** A selected opportunity generates an attributable draft with reviewable nodes and explicit missing accounts/inputs, and no production publication or live provider action occurs.

**Related parent journey.** M11-F03. Priority High.

<a id="feature-11-08"></a>

### Feature 11.08 — Improvement tracking

**Purpose.** Revisit recommendations after rollout and compare actual time saved with the baseline.

**Actor and entry.** Process owner opens Discovery study > Improvement tracking after an attributable workflow has been deployed.

**Prerequisites.** Baseline value model version, related workflow/run identifiers, observed business indicators and agreed comparison windows exist.

**User and system flow**

1. Choose the rollout version/start date and the baseline reporting window. The UI shows measured baseline, assumed coverage and expected targets from the reviewed study.
2. Load comparable post-rollout observations for task completion, manual interventions, duration and operating cost. The service filters to eligible attributable outcomes and reports coverage and freshness.
3. Compare actual avoided effort and net cost/value against the original forecast, accounting for comparable units and period. Highlight improvement, shortfall, uncertainty and incomplete outcome attribution.
4. Review results with owner and update recommendation status or create a follow-up discovery/maintenance action. Preserve the original baseline and a versioned evaluation snapshot.

```mermaid
flowchart TD
    A["Choose rollout and baseline windows"] --> B["Aggregate attributable actual outcomes and costs"]
    B --> C{"Post-rollout observations comparable to baseline?"}
    C -->|Yes| D["Show measured improvement and forecast variance"]
    C -->|No| E["Mark insufficient or incomparable evidence"]
    E --> F["Adjust window or collect missing observations"]
```

**Edge cases and recovery**

- Workflow changed or process scope expanded after rollout: compare appropriate versions/cohorts and flag scope differences rather than claiming improvement on unlike work.
- Operational data missing for manual interventions or external spend: show partial result and missing component, avoiding a fabricated full return.
- Unexpected regression or no improvement: preserve negative result, surface evidence and route follow-up rather than rewriting baseline to create success.

**Acceptance criteria.** A rollout with known baseline and attributable measured post-rollout outcomes shows the correct difference and variance from forecast, and original assumptions remain reviewable.

**Related parent journey.** M11-F03. Priority Medium.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M11-F01 — Create study and collect evidence

![Functional flow diagram and primary screen wireframe for Create study and collect evidence](../assets/m11-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Study creation | Enter business problem, department, process owner and recurring task. | Create scoped study with purpose, owner, approved evidence types and retention. |
| 2. Evidence intake | Upload event log or authorized metadata; map case ID, event and timestamp. | Validate fields, permission, deduplicate events; reject unapproved or out-of-scope evidence. |
| 3. Process map | Choose case grouping and analyze repeated paths. | Order events by timestamp, show path frequency, queues, handoffs and missing sequence data. |
| 4. Process map | Inspect example cases, correct mapping and rerun. | Store analysis and provenance against study snapshot; expose uncertainty and excluded rows. |

### Error and alternate path

- **Condition:** Evidence incomplete, inconsistent time zones or missing permission.
- **Recovery:** Quarantine invalid rows; ask for approved correction with provenance.

**Acceptance check.** Event log yields a traceable process map and excluded invalid records are visible.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/studies | List studies |
| POST /v1/workspaces/{workspace_id}/studies | Create study |
| PATCH /v1/workspaces/{workspace_id}/studies/{id} | Update study |
| POST /v1/workspaces/{workspace_id}/studies/{id}/analyze | Identify automation candidates |
| GET /v1/workspaces/{workspace_id}/process-cases | List process cases |
| POST /v1/workspaces/{workspace_id}/process-cases | Create process case |
| GET /v1/workspaces/{workspace_id}/process-events | List process events |
| POST /v1/workspaces/{workspace_id}/process-events | Create process event |

**Related target entities:** studies, process_cases, process_events.

**Feature groups covered** — 11.01, 11.02, 11.03.

## Flow M11-F02 — Score and prioritize automations

![Functional flow diagram and primary screen wireframe for Score and prioritize automations](../assets/m11-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Opportunity analysis | Review repeated path and candidate automation. | Generate recommendation linked to observed cases and bottleneck evidence. |
| 2. Feasibility | Score available APIs, exceptions, access and implementation complexity. | Record criteria and evidence; distinguish known from unconfirmed provider capabilities. |
| 3. Value model | Enter observed frequency, manual time, coverage and labor cost. | Calculate potential savings with explicit assumptions and duplicate-overlap checks. |
| 4. Opportunity review | Select candidate and confirm assumptions. | Store reviewed decision, owner, target metric and selected evidence. |

### Error and alternate path

- **Condition:** Benefit relies on guessed inputs or unsupported provider access.
- **Recovery:** Flag uncertain score and require owner correction before investment choice.

**Acceptance check.** Process owner can explain recommendation and savings estimate from evidence and editable assumptions.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/studies | List studies |
| POST /v1/workspaces/{workspace_id}/studies | Create study |
| PATCH /v1/workspaces/{workspace_id}/studies/{id} | Update study |
| GET /v1/workspaces/{workspace_id}/opportunities | List opportunities |
| GET /v1/workspaces/{workspace_id}/process-cases | List process cases |
| POST /v1/workspaces/{workspace_id}/process-cases | Create process case |

**Related target entities:** studies, opportunities, process_cases.

**Feature groups covered** — 11.04, 11.05, 11.06.

## Flow M11-F03 — Turn opportunity into workflow and track improvement

![Functional flow diagram and primary screen wireframe for Turn opportunity into workflow and track improvement](../assets/m11-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Opportunity review | Choose Generate workflow draft. | Send bounded requirement/evidence to AI builder, create editable private draft. |
| 2. Draft preview | Review unresolved accounts and scenarios. | Validate node contracts and route to setup/testing. |
| 3. Rollout | Publish through controlled deployment and link opportunity. | Persist workflow/deployment ID against study and baseline. |
| 4. Improvement tracking | Compare measured results after rollout. | Recompute comparable actual metrics and record deviations and owner feedback. |

### Error and alternate path

- **Condition:** Opportunity cannot map to available integrations or post-rollout data is incomplete.
- **Recovery:** Keep proposal pending and mark metric unavailable; suggest manual follow-up.

**Acceptance check.** An approved opportunity links its source, draft, deployment and before/after measurement.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/opportunities | List opportunities |
| POST /v1/workspaces/{workspace_id}/opportunities/{id}/draft | Create a suggested workflow |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/publish | Publish a revision |
| GET /v1/workspaces/{workspace_id}/prompts | List prompts |
| POST /v1/workspaces/{workspace_id}/prompts | Create prompt |
| GET /v1/workspaces/{workspace_id}/daily-metrics | List daily metrics |

**Related target entities:** opportunities, workflows, model_calls, ai_drafts, prompts, daily_metrics.

**Interface details still to define.**

- daily_metrics supports aggregates; evidence-backed business KPI schema requires detailed formulas.

**Feature groups covered** — 11.07, 11.08.

## Rules, state and acceptance

- Collect only authorized evidence for a declared purpose and retain provenance. Savings are estimated until observed and reconciled.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M11-F01 — Event log yields a traceable process map and excluded invalid records are visible.
- [ ] M11-F02 — Process owner can explain recommendation and savings estimate from evidence and editable assumptions.
- [ ] M11-F03 — An approved opportunity links its source, draft, deployment and before/after measurement.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 14](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 03 Projects & governance, 04 Workflow authoring, 13 AI gateway & generation, 18 Metering, analytics & audit, 25 Discovery & process mining.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
