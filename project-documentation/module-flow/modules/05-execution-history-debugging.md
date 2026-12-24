# 05. Execution history & debugging

**Planned release:** R1  |  **Module priority:** High  |  **Feature groups:** 14

Give support engineers a repeatable way to explain what changed between a successful run and a failure.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Operator, builder, support engineer |
| Entry point | Workspace > Runs / Incidents > Run detail |
| Prerequisites | Run read grant, retained redacted traces and version |
| Lifecycle | Observed → Triaged → Repair/test → Recovery → Closed |
| Relevant sprint tasks | 3.7–3.10,4.9,6.2 |
| Current repository baseline | Last 25 completed run snapshots only. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [02. Workflow execution engine](./02-workflow-execution-engine.md), [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [06. Credentials & security](./06-credentials-security.md), [09. Analytics & reporting](./09-analytics-reporting.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

An operator, builder or support engineer enters Workspace Runs, searches/filter logs, opens a run and uses its timeline, performance heatmap and pinned canvas replay to inspect retained stage data (05.01-05.02, 05.10-05.12). If the cause is unclear, compare a healthy run, review redacted payload differences, group repeat failures, and request evidence-based AI diagnosis (05.03-05.05, 05.07). For an incident, isolate invalid records, propose a tested repair or create an incident from a threshold breach (05.06, 05.09, 05.13). Use Module 02 recovery controls to retry only eligible operations with confirmed effect state (05.08). The operator can publish a restricted redacted report and close the incident once recovery or another explicit outcome is confirmed (05.14). Immutable run attempts and prior version evidence remain intact throughout.

```mermaid
flowchart TD
    A["Open workspace Runs or Incidents"] --> B["Filter logs and choose authorized run"]
    B --> C["Inspect timeline replay and retained node data"]
    C --> D{"Cause clear from current evidence?"}
    D -->|No| E["Compare healthy run and request diagnosis"]
    E --> C
    D -->|Yes| F["Triage group issue or isolate invalid records"]
    F --> G{"Safe tested repair or retry eligible?"}
    G -->|No| H["Escalate incident and preserve evidence"]
    G -->|Yes| I["Approve recovery through execution engine"]
    I --> J["Confirm outcome and share redacted report"]
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [05.01 Visual replay](#feature-05-01) | Play, pause and step forward or backward on the workflow canvas. | High | M05-F01 |
| [05.02 Historical inspection](#feature-05-02) | Open saved data from any retained execution stage. | High | M05-F01 |
| [05.03 Run comparison](#feature-05-03) | Place a failed run alongside a known successful execution. | High | M05-F01 |
| [05.04 Payload differences](#feature-05-04) | Highlight missing fields, changed values and unexpected outputs. | High | M05-F01 |
| [05.05 AI diagnosis](#feature-05-05) | Identify likely causes using trace evidence and prior failures. | High | M05-F02 |
| [05.06 Repair suggestions](#feature-05-06) | Propose a configuration change and a test that confirms the fix. | High | M05-F02 |
| [05.07 Error grouping](#feature-05-07) | Group repeated failures under a shared cause. | High | M05-F02 |
| [05.08 Bulk retry](#feature-05-08) | Retry eligible failures together after checking for duplicate writes. | High | M05-F03 |
| [05.09 Record isolation](#feature-05-09) | Quarantine invalid records while valid records continue. | High | M05-F02 |
| [05.10 Execution timeline](#feature-05-10) | Show queue delay and time spent inside each node. | High | M05-F01 |
| [05.11 Performance heatmap](#feature-05-11) | Highlight slow paths on the visual canvas. | Medium | M05-F01 |
| [05.12 Log search](#feature-05-12) | Combine natural-language queries with structured filters. | Medium | M05-F01 |
| [05.13 Incident creation](#feature-05-13) | Open an incident after a configured failure threshold. | Medium | M05-F02 |
| [05.14 Shared report](#feature-05-14) | Share a redacted execution report with restricted access. | Medium | M05-F02 |

## Individual feature flows

Each feature below expands its inventory row into a complete interaction. The parent journey links the feature to the module lifecycle.

<a id="feature-05-01"></a>

### Feature 05.01 — Visual replay

**Purpose and actors.** Let an operator visually reconstruct an execution on the graph used by that run, moving among observed events without issuing new actions.

**Entry and prerequisites.** Runs > selected execution > Visual replay. Pinned graph version, retained execution events and run read grant are required.

**Priority and parent journey.** High. [M05-F01](#flow-m05-f01--inspect-and-compare-executions).

**User and system flow**

1. Open Visual replay and choose the attempt or branch of interest. **System response.** Load the pinned graph and ordered retained events; highlight queued, started, completed, failed and skipped node states.
2. Press Play or toggle Pause and inspect a highlighted step. **System response.** Advance through recorded event ordering using relative playback time, never dispatch operations or change original state.
3. Step backward or forward, seek to a timestamp or select another attempt. **System response.** Reconstruct visible state at the chosen event index and refresh its redacted node inspector.
4. Exit replay to the run detail or select assisted recovery. **System response.** Keep historical run intact; offer separately authorized recovery controls.

```mermaid
flowchart TD
    A["Open pinned execution replay"] --> B["Seek to recorded event on graph"]
    B --> C{"Retained event and node available?"}
    C -->|Yes| D["Render historical state without execution"]
    C -->|No| E["Show missing event or expired trace"]
```

**Edge cases and recovery**

- **Retained events are partial or expired** Show gaps and discontinuities in timeline/replay instead of inventing completion states.
- **Node was deleted in the current editable graph** Render it using the run's pinned version snapshot to preserve its historical identity.
- **Two parallel nodes have near-identical timestamps** Use stable event sequence/causality and represent parallel activity rather than falsely imposing business order.

**Acceptance.** Play, pause and seek reproduce retained execution states on the exact pinned graph, without dispatching any new operation.

<a id="feature-05-02"></a>

### Feature 05.02 — Historical inspection

**Purpose and actors.** Allow authorized users to inspect retained inputs, outputs and metadata at a selected execution stage while enforcing redaction and retention rules.

**Entry and prerequisites.** Run detail > select node > Historical data. Run/attempt and permitted retained trace reference must exist.

**Priority and parent journey.** High. [M05-F01](#flow-m05-f01--inspect-and-compare-executions).

**User and system flow**

1. Open a step and choose its particular attempt or stage such as pre-input/output. **System response.** Resolve stage reference by run, node and attempt identity against the pinned execution version.
2. Inspect readable structured data and missing/redacted field markers. **System response.** Return scoped payload preview, hashes and relevant metadata, masking restricted values and truncating large content.
3. Select or search a field path to investigate its source. **System response.** Navigate to recorded provenance/previous eligible stage without looking up unrelated current customer data.
4. Open linked error or compare stage data if needed. **System response.** Preserve selected attempt context and enforce permissions again for any separate run.

```mermaid
flowchart TD
    A["Select historical execution stage"] --> B["Resolve retained scoped payload reference"]
    B --> C{"Retained data available and allowed?"}
    C -->|Yes| D["Display redacted stage inspection"]
    C -->|No| E["Show unavailable or restricted marker"]
```

**Edge cases and recovery**

- **Payload was purged by retention policy** Show when/why data is unavailable and retain only allowed metadata, without trying to regenerate sensitive history.
- **User can view run status but not restricted data values** Show masked field markers and prevent exporting raw values.
- **Step ran several times with different payloads** Require explicit attempt selection and label actual attempt/time to avoid confusing earlier inputs with final outputs.

**Acceptance.** An operator can inspect the selected stage and attempt with exact provenance; expired or restricted content is explicitly unavailable.

<a id="feature-05-03"></a>

### Feature 05.03 — Run comparison

**Purpose and actors.** Let support engineers compare a failing execution with a known successful execution to locate meaningful deviations in paths, versions, timing and outcomes.

**Entry and prerequisites.** Run detail > Compare runs. User has read access to both runs and their retained pinned graph/event evidence.

**Priority and parent journey.** High. [M05-F01](#flow-m05-f01--inspect-and-compare-executions).

**User and system flow**

1. Choose a baseline successful run or candidate version and the failed run. **System response.** Validate both run grants and load versioned graph, attempt summary and retained data availability.
2. Review aligned steps and lifecycle states side by side. **System response.** Align stable node IDs and compatible contracts, display added/removed/unmatched nodes and different paths.
3. Select the first meaningful divergence or performance delta. **System response.** Open the associated attempts and authorized payload, timing and error evidence.
4. Save or share an approved comparison summary. **System response.** Record references to both immutable runs and redacted result, without modifying run data.

```mermaid
flowchart TD
    A["Choose healthy and failed executions"] --> B["Align versioned node and attempt states"]
    B --> C{"Comparable steps or evidence available?"}
    C -->|Yes| D["Show first divergence and outcome differences"]
    C -->|No| E["Mark unmatched data and choose better baseline"]
```

**Edge cases and recovery**

- **Baseline run uses a materially different graph revision** Explicitly show unmatched nodes/version differences; compare only compatible evidence.
- **One run's payload was removed by retention** Allow available timing/status comparisons but label payload comparison unavailable.
- **A baseline run belongs to an inaccessible workspace** Deny reference without disclosing its details.

**Acceptance.** Comparison displays aligned retained evidence from the exact selected runs and clearly identifies what cannot be compared.

<a id="feature-05-04"></a>

### Feature 05.04 — Payload differences

**Purpose and actors.** Show field-level differences between retained payloads or stages so support engineers can locate missing fields, changed values and schema deviations.

**Entry and prerequisites.** Run comparison > Payload diff or node inspector > Compare input/output. At least two authorized retained payload references exist.

**Priority and parent journey.** High. [M05-F01](#flow-m05-f01--inspect-and-compare-executions).

**User and system flow**

1. Select the two runs/stages and compatible field scope. **System response.** Resolve exact payload snapshots with redaction and check compatible schema/version.
2. Review highlighted additions, removals, changed types and changed permitted values. **System response.** Compare canonical structure, preserve missing/null distinction, and avoid comparing masked raw values.
3. Filter by changed field or inspect a nested path. **System response.** Expand only allowed retained metadata and associate the exact source and destination paths.
4. Copy an allowed path or open it in the relevant mapping inspector. **System response.** Preserve run/version linkage and recheck access on the new screen.

```mermaid
flowchart TD
    A["Select two retained payloads"] --> B["Compare canonical scoped field structure"]
    B --> C{"Data compatible and visible?"}
    C -->|Yes| D["Highlight missing changed and added fields"]
    C -->|No| E["Show unavailable or incomparable paths"]
```

**Edge cases and recovery**

- **Array order differs between two snapshots** Use declared identity matching if available or show index-level differences explicitly.
- **Both values are masked or redacted** Indicate that value comparison is restricted rather than revealing equality or guessing raw change.
- **One snapshot uses missing field and other uses explicit null** Show their distinct states instead of normalizing to the same value.

**Acceptance.** The diff identifies additions, deletions, changed types and meaningful values accurately while protecting restricted fields and labeling schema mismatch.

<a id="feature-05-05"></a>

### Feature 05.05 — AI diagnosis

**Purpose and actors.** Help support engineers diagnose likely causes from observed trace evidence, known error classes and prior comparable failures without inventing facts.

**Entry and prerequisites.** Run detail or Incident > AI Diagnosis. Approved model, accessible redacted trace and run/version evidence are needed.

**Priority and parent journey.** High. [M05-F02](#flow-m05-f02--triage-incident-and-propose-repair).

**User and system flow**

1. Select failure scope and ask for diagnosis. **System response.** Collect only permitted attempt errors, relevant node contract and redacted recent comparable evidence.
2. Review ranked likely causes, supporting records and confidence/uncertainty. **System response.** Separate recorded facts, inferred cause and missing information; identify affected step or provider condition.
3. Open underlying evidence such as comparable error group, timing or payload deviation. **System response.** Navigate to exact authorized trace records and refine the diagnosis where requested.
4. Choose recommended investigation or route to assisted repair. **System response.** Record the diagnosis proposal and leave execution/recovery unchanged until user authorization.

```mermaid
flowchart TD
    A["Select failure for AI diagnosis"] --> B["Analyze redacted trace and prior patterns"]
    B --> C{"Cause supported by available evidence?"}
    C -->|Yes| D["Show ranked cause with cited inspection"]
    C -->|No| E["Report uncertainty and request missing trace"]
```

**Edge cases and recovery**

- **Trace does not include needed provider acknowledgement** Mark unknown external result and recommend reconciliation rather than a guessed cause.
- **A similar previous failure had different connector version/context** Label weak similarity instead of misclassifying the current incident.
- **AI request fails or reaches allowed budget** Show generation failure and retain manual investigation controls and original evidence.

**Acceptance.** A diagnosis cites the selected failed attempt and related evidence, clearly marks uncertainty and cannot itself change configuration or retry an external write.

<a id="feature-05-06"></a>

### Feature 05.06 — Repair suggestions

**Purpose and actors.** Provide a proposed targeted configuration or graph correction and associated regression test for a recorded failure, allowing a builder to judge and release the fix safely.

**Entry and prerequisites.** Run detail > Repair suggestion. User has evidence access, AI/repair rights and permitted editable target draft.

**Priority and parent journey.** High. [M05-F02](#flow-m05-f02--triage-incident-and-propose-repair).

**User and system flow**

1. Choose the failure and request a repair suggestion. **System response.** Generate a bounded diff against its pinned version using redacted trace and actual connector contracts.
2. Inspect proposed changed fields, graph nodes and expected improvement. **System response.** Validate compatibility and identify affected branches, credentials and side effects; reject unsupported changes.
3. Apply selected patch to an authorized draft and add the suggested fixture. **System response.** Preserve the original failed revision and save reviewable repair/test artifacts.
4. Run tests and request required release approval. **System response.** Record test status and failure evidence; hand approved fix to Module 01 publication flow only when policy permits.

```mermaid
flowchart TD
    A["Open targeted repair suggestion"] --> B["Validate diff and create regression fixture"]
    B --> C{"Repair test succeeds and review permits?"}
    C -->|Yes| D["Send repaired draft to release gate"]
    C -->|No| E["Keep prior deployment and revise correction"]
```

**Edge cases and recovery**

- **The failure is a known transient provider outage with no graph defect** Recommend eligible retry or wait instead of generating unnecessary repair.
- **Patch modifies behavior outside the identified failure branch** Flag broader impacts and require explicit review and tests before acceptance.
- **The draft changed since suggestion was created** Refresh or rebase proposal against current revision, retaining original failure context.

**Acceptance.** A repair is visible as an exact scoped diff with a reproducible test and cannot replace a live deployment without normal release validation.

<a id="feature-05-07"></a>

### Feature 05.07 — Error grouping

**Purpose and actors.** Group recurring errors using a normalized cause signature so support can identify repeat incidents and investigate underlying trends.

**Entry and prerequisites.** Runs > Failures > Error groups. Retained scoped error metadata and normalized categorization policy are available.

**Priority and parent journey.** High. [M05-F02](#flow-m05-f02--triage-incident-and-propose-repair).

**User and system flow**

1. Select time range, environment, workflow or connector filters. **System response.** Retrieve allowed failure events and compute scoped grouping signatures from normalized error class, operation and relevant stable nonsecret details.
2. Inspect group counts, first/last occurrence and affected run list. **System response.** Aggregate distinct failure attempts/runs with deduplicated identities, preserving exact source evidence.
3. Open a group to inspect common evidence and exceptions. **System response.** Show representative traces plus divergence records, separating suspected similarity from confirmed cause.
4. Merge, split or assign a group where authorized. **System response.** Persist reviewed classification or incident link without changing original errors or retry state.

```mermaid
flowchart TD
    A["Select filtered failure records"] --> B["Normalize error signatures and counts"]
    B --> C{"Repeated signature actually comparable?"}
    C -->|Yes| D["Display grouped issue and affected runs"]
    C -->|No| E["Keep distinct or uncertain issues separate"]
```

**Edge cases and recovery**

- **Dynamic IDs or timestamps differ in otherwise same error** Normalize nonsemantically variable tokens but retain original redacted message.
- **Identical status code represents different root causes** Use operation/context evidence and permit reviewable split rather than forcing a single group.
- **User filters across restricted projects** Return only eligible failures and avoid leaking global group totals for inaccessible data.

**Acceptance.** Repeat comparable failure signatures produce a group linking each contributing run, while materially different causes stay distinguishable.

<a id="feature-05-08"></a>

### Feature 05.08 — Bulk retry

**Purpose and actors.** Retry a selected batch of failed operations only after showing individual eligibility and preventing duplicate or uncertain external effects.

**Entry and prerequisites.** Runs > failed runs or isolated records > Bulk retry. Recovery permission and retained effect/checkpoint evidence are required.

**Priority and parent journey.** High. [M05-F03](#flow-m05-f03--bulk-retry-and-recovery).

**User and system flow**

1. Select failures or filter a group and choose Bulk retry. **System response.** Collect selected stable run/step IDs, reevaluate latest state and exclude already recovered/canceled records.
2. Inspect eligibility preview with safe resume points, uncertain effects and per-item exclusion reasons. **System response.** Check recovery policy, version/checkpoint compatibility, grants, rate/budget limits and duplicate-effect identity.
3. Confirm retry for eligible entries after required approvals. **System response.** Create per-item idempotent recovery requests via Module 02, without scheduling excluded entries.
4. Monitor the resulting recovery batch and review mixed outcomes. **System response.** Display linked attempts, statuses and retry/reconciliation results per original entry.

```mermaid
flowchart TD
    A["Select failed entries for bulk retry"] --> B["Recheck eligibility and side-effect outcomes"]
    B --> C{"Entry safe to retry?"}
    C -->|Yes| D["Create idempotent recovery request"]
    C -->|No| E["Exclude entry with reconciliation reason"]
```

**Edge cases and recovery**

- **One selected operation may have already committed an unacknowledged write** Exclude or pause that entry and request individual effect reconciliation.
- **A run recovers between preview and confirmation** Reject stale retry eligibility for that item and preserve its completed state.
- **The retry batch is partially accepted due to changing grants or quotas** Show per-item outcomes and allow safe re-selection without retrying accepted entries twice.

**Acceptance.** Bulk retry creates one recovery request per currently eligible item and visibly excludes unsafe or stale items without repeating confirmed effects.

<a id="feature-05-09"></a>

### Feature 05.09 — Record isolation

**Purpose and actors.** Allow invalid records in a multi-record execution to be quarantined and corrected while eligible records proceed according to the workflow's configured isolation policy.

**Entry and prerequisites.** Runs > record-level results > Isolate failed records. Workflow must define record identity and isolation behavior with retained allowed evidence.

**Priority and parent journey.** High. [M05-F02](#flow-m05-f02--triage-incident-and-propose-repair).

**User and system flow**

1. Inspect processed batch and identify failed records. **System response.** Display per-record outcomes and validation or provider error associated with stable record identity.
2. Select records for quarantine or review automatic isolation. **System response.** Record quarantined status, failure reason and permitted correction fields; protect eligible successful effects.
3. Correct invalid data or provide authorized recovery requirements. **System response.** Validate changes as a reviewable correction against the record contract and retain original error lineage.
4. Retry eligible isolated records or close them with explicit final outcome. **System response.** Create linked operation identities/attempts only for the isolated record scope, reconciled for prior effects.

```mermaid
flowchart TD
    A["Process batch and record outcomes"] --> B["Identify invalid record with stable ID"]
    B --> C{"Record valid for downstream handling?"}
    C -->|Yes| D["Continue eligible record processing"]
    C -->|No| E["Quarantine and allow authorized correction"]
```

**Edge cases and recovery**

- **A batch contains an unsafe unresolved transaction shared by several records** Pause dependent records as needed, rather than assuming independent isolation.
- **Quarantine data contains restricted values** Keep encrypted/retention-controlled references and show only permitted correction fields.
- **Corrected record conflicts with an already processed business identity** Require reconciliation or reject retry to avoid duplicate output.

**Acceptance.** A malformed record is quarantined with reason, valid independent records continue, and retry of a fixed isolated record leaves successful records untouched.

<a id="feature-05-10"></a>

### Feature 05.10 — Execution timeline

**Purpose and actors.** Present run timing across acceptance, queue, worker attempts and dependencies to show where time was spent and why a run was delayed.

**Entry and prerequisites.** Run detail > Timeline. Retained execution events include timestamps/ordering and distinct queue/wait/attempt states.

**Priority and parent journey.** High. [M05-F01](#flow-m05-f01--inspect-and-compare-executions).

**User and system flow**

1. Open Timeline and select run attempt view or full run. **System response.** Build ordered intervals from accepted event, scheduling, dispatch, step start/finish and waiting states.
2. Inspect queue delay, node duration, dependency waits and retries. **System response.** Calculate durations from observed state transitions and prevent double-counting concurrent intervals as wall-clock duration.
3. Select a segment and drill into specific attempt or wait reason. **System response.** Open authorized evidence and relevant run controls; preserve timestamp/timezone context.
4. Change time scale or compare another run. **System response.** Display comparable durations, mark missing events and retain the original observed data.

```mermaid
flowchart TD
    A["Open execution timeline"] --> B["Construct observed state intervals"]
    B --> C{"Complete timing boundaries available?"}
    C -->|Yes| D["Show queue wait and active durations"]
    C -->|No| E["Mark unknown spans and available events"]
```

**Edge cases and recovery**

- **Worker clock differs from event recording clock** Use durable server/event ordering where available and flag potentially incomparable measurement.
- **Parallel node timings overlap** Show parallel intervals and calculate wall-clock duration independently of sum of step times.
- **Run is still active or event end has not arrived** Show elapsed provisional duration and latest event time, never fabricate a completion timestamp.

**Acceptance.** Timeline distinguishes queue delay, actual processing and waiting/retry intervals and accurately preserves concurrent step timing.

<a id="feature-05-11"></a>

### Feature 05.11 — Performance heatmap

**Purpose and actors.** Highlight slower operations and paths on the workflow canvas so builders can locate bottlenecks using measurable retained run history.

**Entry and prerequisites.** Run detail or Workflow > Performance heatmap. Accessible pinned graph and comparable step timing dataset are available.

**Priority and parent journey.** Medium. [M05-F01](#flow-m05-f01--inspect-and-compare-executions).

**User and system flow**

1. Choose the version, observed period and metric such as median or percentile step duration. **System response.** Load eligible step measurements, separate retries and missing timing data from comparable successful outcomes.
2. Enable heatmap and inspect colored nodes or paths. **System response.** Overlay normalized timing buckets on stable graph node IDs without changing executable graph.
3. Click a highlighted slow operation. **System response.** Show timing distribution, sample count, queue vs active interval and contributing authorized runs.
4. Compare another period/version or open optimization assistant. **System response.** Recalculate only comparable data and offer analysis without applying any graph change.

```mermaid
flowchart TD
    A["Select graph version and timing metric"] --> B["Aggregate comparable step duration data"]
    B --> C{"Enough measured samples?"}
    C -->|Yes| D["Color measured hotspots and open evidence"]
    C -->|No| E["Show insufficient timing data"]
```

**Edge cases and recovery**

- **A rarely executed branch has one extreme measurement** Show low sample confidence and observed value rather than falsely ranking it as persistent bottleneck.
- **A node has changed implementation/version materially** Separate old/new measurements or warn that cross-version comparison is not equivalent.
- **High wall-clock duration is primarily intentional wait** Distinguish waiting from active processing using configured metric to avoid misleading optimization.

**Acceptance.** The heatmap highlights actual slower nodes, shows contributing measured evidence and clearly labels insufficient samples.

<a id="feature-05-12"></a>

### Feature 05.12 — Log search

**Purpose and actors.** Support efficient search across eligible execution logs using structured filters or a natural-language query translated into inspectable criteria.

**Entry and prerequisites.** Workspace > Runs > Logs/Search. Scoped indexed log evidence, allowed model for natural-language translation and log read grant apply.

**Priority and parent journey.** Medium. [M05-F01](#flow-m05-f01--inspect-and-compare-executions).

**User and system flow**

1. Enter an error phrase or natural-language query and choose time/workflow filters. **System response.** Translate permitted query to explicit structured filters or direct redacted text search, showing interpretation.
2. Review and adjust filters such as status, operation, attempt or time window. **System response.** Apply authorization before search, index only allowed fields and preserve exact selected criteria.
3. Inspect matching records with highlighted allowed excerpts. **System response.** Return paginated scoped results and stable run/attempt identifiers without exposing protected content.
4. Open a result's run detail or save filter preset. **System response.** Navigate with retained query context and store allowed view preferences without copying restricted log values.

```mermaid
flowchart TD
    A["Enter log query and filters"] --> B["Interpret query and search authorized records"]
    B --> C{"Matching accessible records available?"}
    C -->|Yes| D["Show scoped results and open trace"]
    C -->|No| E["Display no match or refine filters"]
```

**Edge cases and recovery**

- **Natural-language interpretation incorrectly selects a timeframe/status** Show explicit parsed filters and let the operator correct them before claiming results.
- **Query attempts to search a token or secret value** Protected values are excluded/redacted from search index and returned preview.
- **Logs expired or indexing delayed** Explain missing range/freshness and allow direct authorized run inspection when retained.

**Acceptance.** A natural-language failure query exposes its applied filters and returns only authorized traces with usable run links and safe excerpts.

<a id="feature-05-13"></a>

### Feature 05.13 — Incident creation

**Purpose and actors.** Create manageable incidents automatically or manually when a failure threshold is met, linking affected executions and supporting acknowledgement and escalation.

**Entry and prerequisites.** Operations > Incidents > Threshold rules or Run detail > Create incident. Authorized incident management and observable failure metrics are available.

**Priority and parent journey.** Medium. [M05-F02](#flow-m05-f02--triage-incident-and-propose-repair).

**User and system flow**

1. Define monitored workflow/connector, failure count/rate, observation window and severity/owner. **System response.** Validate threshold inputs and recipient grants; store rule scope and revision.
2. Inspect alert preview or manually create incident from a relevant failed run. **System response.** Create incident candidate with stable grouping identity and source evidence.
3. When threshold is breached, review created/updated incident and notification. **System response.** Deduplicate threshold evaluations for the same open issue and append affected run references.
4. Acknowledge, assign, investigate and resolve after outcomes are confirmed. **System response.** Persist lifecycle actor/time, rule evidence and linked recovery actions without deleting original failures.

```mermaid
flowchart TD
    A["Observe filtered failure metric"] --> B["Evaluate threshold and open issue identity"]
    B --> C{"Incident threshold reached?"}
    C -->|Yes| D["Create or update scoped incident once"]
    C -->|No| E["Keep monitoring without incident"]
```

**Edge cases and recovery**

- **Repeated evaluation detects the same open incident** Append new evidence or update occurrence count without creating repeated tickets/notifications.
- **Insufficient eligible data makes a rate denominator invalid** Do not fire a false rate alert; show Unknown/evaluation skipped.
- **Assigned incident owner loses access** Restrict incident content and route reassignment to authorized manager.

**Acceptance.** Crossing a configured failure threshold creates one appropriate incident, and repeated failures update its evidence and count.

<a id="feature-05-14"></a>

### Feature 05.14 — Shared report

**Purpose and actors.** Enable operators to prepare a redacted execution report for authorized support or business recipients with scoped access and auditable sharing.

**Entry and prerequisites.** Run detail or Incident > Share report. User holds share permission and can access eligible retained run/incident evidence.

**Priority and parent journey.** Medium. [M05-F02](#flow-m05-f02--triage-incident-and-propose-repair).

**User and system flow**

1. Choose report scope such as summary, selected trace steps, comparison or incident timeline. **System response.** Assemble permitted references and default to restricted-field redaction.
2. Preview recipient-visible report and choose sharing scope or approved destination. **System response.** Show omitted fields, enforce audience authorization, access expiration and available sharing policy.
3. Confirm share/export of the redacted report. **System response.** Create a versioned scoped artifact or access link with audit entry and no raw secrets.
4. Review access status and revoke sharing when appropriate. **System response.** Invalidate future link access and preserve sharing/revocation history and immutable source run evidence.

```mermaid
flowchart TD
    A["Choose execution report scope"] --> B["Preview redacted audience-specific artifact"]
    B --> C{"Sharing recipient and scope allowed?"}
    C -->|Yes| D["Create controlled report and audit share"]
    C -->|No| E["Block sharing and correct audience or scope"]
```

**Edge cases and recovery**

- **Selected evidence includes protected payload fields** Mask or omit them before preview and output, even for direct report download.
- **Recipient is outside approved workspace/policy or lacks access** Block sharing or require approved access grant, without revealing hidden report content.
- **Shared access expires or is revoked** Deny later access while preserving auditable historic share state.

**Acceptance.** A permitted recipient can view the exact approved redacted report scope, and expiry or revocation blocks future access without modifying the run.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M05-F01 — Inspect and compare executions

![Functional flow diagram and primary screen wireframe for Inspect and compare executions](../assets/m05-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Runs list | Filter by workflow, status, time, environment or correlation ID. | Query authorized projections with pagination and retention. |
| 2. Run inspector | Select run and view recorded path. | Load immutable version, attempts, timestamps and retained outputs. |
| 3. Compare | Compare two runs or payloads. | Align stable nodes, calculate redacted differences, duration and unmatched nodes. |
| 4. Inspector | Search logs and inspect slow step. | Show structured timings/errors and update from persisted event cursor. |

### Error and alternate path

- **Condition:** Payload expired or incompatible version.
- **Recovery:** Show retained metadata and unavailable markers; compare only matching nodes.

**Acceptance check.** Two runs can be compared without revealing masked fields or altering history.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |
| GET /v1/workspaces/{workspace_id}/run-steps | List run steps |
| GET /v1/workspaces/{workspace_id}/step-attempts | List step attempts |
| GET /v1/workspaces/{workspace_id}/run-events | List run events |
| GET /v1/workspaces/{workspace_id}/versions | List versions |

**Related target entities:** runs, run_steps, step_attempts, run_events, workflow_versions.

**Feature groups covered** — 05.01, 05.02, 05.03, 05.04, 05.10, 05.11, 05.12.

## Flow M05-F02 — Triage incident and propose repair

![Functional flow diagram and primary screen wireframe for Triage incident and propose repair](../assets/m05-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Incident groups | Group errors and inspect record. | Fingerprint connector/operation/error class and preserve underlying references. |
| 2. Failed records | Isolate failing items. | Keep item identity, successful checkpoints and permitted payload view. |
| 3. Repair panel | Ask AI or draft correction. | Use sanitized trace and original error; create repair draft and require simulation. |
| 4. Incident report | Assign owner and generate support report. | Record severity/decision trail and authorized redacted report artifact. |

### Error and alternate path

- **Condition:** Cause unknown or report contains sensitive data.
- **Recovery:** Require investigation and mask sensitive details before sharing.

**Acceptance check.** Incident links each grouped run and provides redacted actionable evidence.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/incidents | List incidents |
| POST /v1/workspaces/{workspace_id}/incidents | Create incident |
| PATCH /v1/workspaces/{workspace_id}/incidents/{id} | Update incident |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |
| GET /v1/workspaces/{workspace_id}/run-steps | List run steps |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |

**Related target entities:** incidents, runs, run_steps, workflows.

**Interface details still to define.**

- ai-requests has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 05.05, 05.06, 05.07, 05.09, 05.13, 05.14.

## Flow M05-F03 — Bulk retry and recovery

![Functional flow diagram and primary screen wireframe for Bulk retry and recovery](../assets/m05-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Retry preview | Select failed runs/records. | Check state, pinned version, grant, attempt budget and logical effect key. |
| 2. Retry preview | Confirm eligible retry. | Reconcile uncertain writes and dispatch selected allowed work. |
| 3. Recovery timeline | Watch attempts. | Append events; preserve completed results and original error. |
| 4. Incident | Close resolved issues or escalate blocked items. | Reconcile final state, usage and unresolved records. |

### Error and alternate path

- **Condition:** One run already completed or unsafe to retry.
- **Recovery:** Exclude it with reason; process only confirmed eligible work.

**Acceptance check.** A bulk retry adds attempts only to eligible records and preserves audit decisions.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |
| POST /v1/workspaces/{workspace_id}/runs/{id}/retry | Retry a failed run |
| GET /v1/workspaces/{workspace_id}/run-steps | List run steps |
| GET /v1/workspaces/{workspace_id}/step-attempts | List step attempts |
| GET /v1/workspaces/{workspace_id}/incidents | List incidents |
| POST /v1/workspaces/{workspace_id}/incidents | Create incident |
| PATCH /v1/workspaces/{workspace_id}/incidents/{id} | Update incident |

**Related target entities:** runs, run_steps, step_attempts, incidents.

**Feature groups covered** — 05.08.

## Rules, state and acceptance

- Historical replay is read-only. Logs are redacted at ingestion/display and scoped by project. Recovery actions must be reconciled.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M05-F01 — Two runs can be compared without revealing masked fields or altering history.
- [ ] M05-F02 — Incident links each grouped run and provides redacted actionable evidence.
- [ ] M05-F03 — A bulk retry adds attempts only to eligible records and preserves audit decisions.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 8](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 04 Workflow authoring, 09 Runtime & dispatch, 10 Steps, retries & incidents, 16 Testing & migration assistant, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
