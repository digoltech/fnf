# 02. Workflow execution engine

**Planned release:** R1  |  **Module priority:** High  |  **Feature groups:** 15

Recover interrupted work without repeating completed transactions. Give operators control over deadlines, resource use and recovery actions.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Builder, operator, SRE, workspace administrator |
| Entry point | Editor > Run settings / Deployments > Runs |
| Prerequisites | Published version or explicit test revision; authorized trigger and connections |
| Lifecycle | Accepted → Queued → Running ↔ Waiting/Retrying → Succeeded/Failed/Canceled |
| Relevant sprint tasks | 2.5–2.8,3.7–3.9,6.2 |
| Current repository baseline | Starter traverses pure steps inline or one Temporal activity. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [04. Integration management](./04-integration-management.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [06. Credentials & security](./06-credentials-security.md), [09. Analytics & reporting](./09-analytics-reporting.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md), [14. Human tasks & approvals](./14-human-tasks-approvals.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

The builder configures the deployment's run policies, including dependencies, queue priority, business hours, calendars, deadlines and worker resources (02.05-02.06, 02.08, 02.10-02.12, 02.14). A trigger or manual run creates an accepted event and deduplicated run, then waits in a durable queue. A worker pins the published graph and executes the next eligible step while persisting attempts and checkpoints. For errors it classifies the outcome, applies retry/rate policies, resumes from compatible state, chooses a permitted fallback or runs approved compensation (02.01-02.04, 02.07, 02.13). Budget reservations and completion estimates provide limits and operator control (02.09, 02.15). The engine records a terminal outcome and hands authorized evidence to Module 05, while metered usage flows to Module 25 and any required decisions use Module 14.

```mermaid
flowchart TD
    A["Trigger or manual run accepted"] --> B{"Event already accepted?"}
    B -->|Yes| C["Return existing run identity"]
    B -->|No| D["Create durable queued run"]
    D --> E{"Dependencies and schedule satisfied?"}
    E -->|No| F["Wait with reason and deadline"]
    F --> E
    E -->|Yes| G["Allocate worker and reserve cost"]
    G --> H{"Step completed safely?"}
    H -->|No| I["Classify retry or recovery decision"]
    I --> G
    H -->|Yes| J["Persist checkpoint and next step"]
    J --> K{"Workflow finished?"}
    K -->|No| G
    K -->|Yes| L["Record terminal result and usage"]
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [02.01 Error-aware retries](#feature-02-01) | Choose retry timing and limits by error type and provider guidance. | High | M02-F02 |
| [02.02 Resume at failure](#feature-02-02) | Continue from compatible saved inputs after an operator fixes a step. | High | M02-F02 |
| [02.03 Fallback services](#feature-02-03) | Route a failed request to an approved alternative provider. | High | M02-F02 |
| [02.04 Checkpoints](#feature-02-04) | Save progress at important stages for controlled recovery. | High | M02-F02 |
| [02.05 Duplicate prevention](#feature-02-05) | Recognize repeated business events across deliveries and retries. | High | M02-F01 |
| [02.06 Queue priorities](#feature-02-06) | Reserve capacity for time-sensitive runs during peaks. | Medium | M02-F01 |
| [02.07 Adaptive rate limits](#feature-02-07) | Adjust throughput to provider quotas and throttling responses. | High | M02-F02 |
| [02.08 Dependencies](#feature-02-08) | Show prerequisites and wait for required workflows to complete. | High | M02-F01 |
| [02.09 Cost limits](#feature-02-09) | Pause or stop a run before it exceeds a configured spending cap. | High | M02-F03 |
| [02.10 Business hours](#feature-02-10) | Restrict selected actions to local working hours. | Medium | M02-F01 |
| [02.11 Holiday calendars](#feature-02-11) | Apply public holidays and organization closures to schedules. | Medium | M02-F01 |
| [02.12 Service deadlines](#feature-02-12) | Track completion against agreed deadlines and escalate overdue work. | High | M02-F01 |
| [02.13 Compensating actions](#feature-02-13) | Define a corrective action for each reversible external operation. | High | M02-F02 |
| [02.14 Worker allocation](#feature-02-14) | Route large jobs to suitable worker pools. | Medium | M02-F01 |
| [02.15 Completion forecasts](#feature-02-15) | Estimate finish time from historical runs and current backlog. | Medium | M02-F03 |

## Individual feature flows

Each feature below expands its inventory row into a complete interaction. The parent journey links the feature to the module lifecycle.

<a id="feature-02-01"></a>

### Feature 02.01 — Error-aware retries

**Purpose and actors.** Let the builder define safe retry policies and allow the operator to see why a failed attempt is retried, delayed or rejected.

**Entry and prerequisites.** Editor > node execution policy > Retry settings; Run detail > Attempts. The node's side-effect class and provider retry guidance are known.

**Priority and parent journey.** High. [M02-F02](#flow-m02-f02--execute-and-recover-failed-steps).

**User and system flow**

1. Choose eligible error classes, maximum attempts, bounded backoff and jitter. **System response.** Persist policy on the draft and validate limits against workspace controls.
2. Run the deployed version and inspect an attempt after a transient error. **System response.** Classify the error, honor provider Retry-After within policy, and record next eligible attempt and its timer.
3. Use Retry now or Stop from the attempts panel. **System response.** Check authorization, remaining attempts, deadline and duplicate-effect risk before changing the scheduled transition.
4. Observe the next attempt or terminal failure. **System response.** Reuse logical operation identity, append attempt evidence and stop when the bounded policy is exhausted.

```mermaid
flowchart TD
    A["Step returns provider error"] --> B["Classify error and check retry budget"]
    B --> C{"Retry safe and policy allows?"}
    C -->|Yes| D["Schedule bounded next attempt"]
    C -->|No| E["Fail or require recovery decision"]
```

**Edge cases and recovery**

- **A permanent authorization or validation error occurs** Mark it non-retryable and present the required credential or configuration correction.
- **Provider request times out after a possible external write** Pause as uncertain and reconcile external result before any next attempt.
- **Retry-After exceeds service deadline** Record the constraint and terminate or escalate according to the deadline policy.

**Acceptance.** A 429 with usable Retry-After schedules an allowable delayed attempt, while an ambiguous write or permanent 4xx is not automatically repeated.

<a id="feature-02-02"></a>

### Feature 02.02 — Resume at failure

**Purpose and actors.** Enable an operator to resume a failed run from its recorded boundary after a safe correction without executing confirmed earlier effects again.

**Entry and prerequisites.** Runs > Failed run > Resume. A retained checkpoint, published version, compatible runtime contract and recovery grant are required.

**Priority and parent journey.** High. [M02-F02](#flow-m02-f02--execute-and-recover-failed-steps).

**User and system flow**

1. Open the failure and select Resume from failed step. **System response.** Load the failed step attempt, checkpoint, pinned graph version and known side-effect records.
2. Fix the permitted binding or choose an explicitly compatible corrected draft/version. **System response.** Validate checkpoint compatibility, data schema, tool grants and the exact set of changes.
3. Review a resume preview listing skipped, retried and remaining steps. **System response.** Flag uncertain external effects and compute the required reconciliation or approval.
4. Confirm resume once eligible. **System response.** Create a new recovery attempt linked to the original run, reuse prior logical effect IDs and dispatch the failed boundary.

```mermaid
flowchart TD
    A["Select failed run to resume"] --> B["Verify checkpoint and corrected contract"]
    B --> C{"Safe compatible recovery boundary?"}
    C -->|Yes| D["Continue at failed step with same effect ID"]
    C -->|No| E["Block and require replay plan or reconciliation"]
```

**Edge cases and recovery**

- **The correction changes upstream inputs or node contracts** Refuse a checkpoint-based resume and allow the operator to start a separately approved replay.
- **A previous external write cannot be confirmed or disproven** Expose unknown status and require provider reconciliation or manual decision.
- **Checkpoint was removed under retention policy** Disable direct resume and identify the required data recovery path.

**Acceptance.** Resuming a corrected failed action uses a compatible retained checkpoint and never runs already confirmed upstream writes again.

<a id="feature-02-03"></a>

### Feature 02.03 — Fallback services

**Purpose and actors.** Let the builder declare approved alternative providers for an operation and route eligible failures to a compatible fallback under the pinned policy.

**Entry and prerequisites.** Editor > node execution policy > Fallback. Alternatives must provide equivalent required operation contract and have separately authorized credentials.

**Priority and parent journey.** High. [M02-F02](#flow-m02-f02--execute-and-recover-failed-steps).

**User and system flow**

1. Add a primary operation and ordered alternate services. **System response.** Validate input/output compatibility, allowed error triggers, customer account scope and policy constraints.
2. Review fallback field mappings, estimated costs and provider call behavior. **System response.** Persist an explicit fallback policy and block unconfigured credentials or incompatible output shape.
3. Inspect a run when the primary service fails. **System response.** Classify the outcome and check whether the primary external effect is known absent before selecting an alternate.
4. Confirm or observe permitted fallback execution. **System response.** Record chosen provider, reason, attempt and normalized result; preserve the run and logical effect identity.

```mermaid
flowchart TD
    A["Primary operation encounters allowed failure"] --> B["Check fallback contract and prior effect"]
    B --> C{"Approved fallback safe to use?"}
    C -->|Yes| D["Invoke alternate and log route"]
    C -->|No| E["Pause for reconciliation or fail"]
```

**Edge cases and recovery**

- **Primary request timed out after a possible charge** Do not charge through an alternate until the original transaction is reconciled.
- **Fallback credential or provider quota is unavailable** Try later eligible approved alternate or report the exhausted fallback chain.
- **Alternate has a different required output schema** Reject that fallback at configuration or runtime compatibility check.

**Acceptance.** An eligible pre-effect provider failure routes to the approved equivalent alternate, while uncertain primary effects prevent duplicate fallback writes.

<a id="feature-02-04"></a>

### Feature 02.04 — Checkpoints

**Purpose and actors.** Preserve the minimal durable execution state required to inspect and safely resume a run after a worker interruption.

**Entry and prerequisites.** Editor > Run settings > Recovery boundaries; Runs > Progress. A pinned workflow version and permitted storage retention policy apply.

**Priority and parent journey.** High. [M02-F02](#flow-m02-f02--execute-and-recover-failed-steps).

**User and system flow**

1. Configure checkpoint boundaries for significant processing or side effects. **System response.** Validate which state and references are necessary and whether data retention permits them.
2. Execute a checkpoint-enabled workflow and inspect progress events. **System response.** Persist checkpoint IDs, completed logical operations, compatible state and encrypted eligible data references only after the boundary is consistent.
3. After interruption, review the newest usable checkpoint in the run recovery panel. **System response.** Verify integrity, workflow version and prior effect outcomes before exposing resume eligibility.
4. Resume from the available boundary. **System response.** Restore the checkpoint and continue through remaining steps with linked attempts.

```mermaid
flowchart TD
    A["Complete designated workflow boundary"] --> B["Persist consistent state and effect references"]
    B --> C{"Retained checkpoint usable?"}
    C -->|Yes| D["Resume remaining operations from boundary"]
    C -->|No| E["Reconcile state or require manual replay"]
```

**Edge cases and recovery**

- **Worker crashes after effect confirmation but before checkpoint commit** Use durable effect identity/result to reconcile the boundary before proceeding.
- **Checkpoint payload becomes invalid or retention deletes it** Mark resume unavailable and never reconstruct missing values by guessing.
- **A checkpoint contains restricted information** Store permitted references and redacted display data, enforcing retention and encryption controls.

**Acceptance.** An interruption after a committed boundary recovers from the newest compatible checkpoint rather than recommitting completed effects.

<a id="feature-02-05"></a>

### Feature 02.05 — Duplicate prevention

**Purpose and actors.** Recognize repeated trigger deliveries representing the same business event and prevent them from creating additional runs or duplicate logical effects.

**Entry and prerequisites.** Trigger/Deployment settings > Event identity and deduplication. A stable provider event ID or configured deterministic key is required.

**Priority and parent journey.** High. [M02-F01](#flow-m02-f01--accept-and-dispatch-run).

**User and system flow**

1. Choose the event identity field or compose an approved canonical key. **System response.** Validate identity requirements and define deduplication scope per deployment/trigger.
2. Send an event and inspect the acceptance record. **System response.** Atomically persist the event key and initial run reference before dispatch.
3. Redeliver the same event or inspect an automatic delivery retry. **System response.** Look up the existing accepted identity and return its run reference without enqueueing a second run.
4. Inspect the delivery history and reconciliation result. **System response.** Append delivery metadata, retain the original run identity and flag conflicting duplicate content.

```mermaid
flowchart TD
    A["Receive trigger delivery"] --> B["Normalize business event identity"]
    B --> C{"Identity already exists?"}
    C -->|Yes| D["Return existing run and record delivery"]
    C -->|No| E["Atomically accept event and queue run"]
```

**Edge cases and recovery**

- **Same identity arrives concurrently on two receivers** Use a unique durable constraint and return the committed winner's run; only one dispatch is created.
- **Same key arrives with different material payload** Flag a dedup conflict and do not silently replace the accepted business event.
- **Provider supplies no stable identifier** Require configured deterministic identity or clearly classify that trigger as unable to guarantee business deduplication.

**Acceptance.** Two concurrent deliveries with the same scoped identity point to the same run and produce only one logical operation.

<a id="feature-02-06"></a>

### Feature 02.06 — Queue priorities

**Purpose and actors.** Give administrators and authorized builders control over time-sensitive runs while preserving capacity and fairness for normal work.

**Entry and prerequisites.** Deployment > Run policy > Queue priority; Operations > Queue. Priority classes and workspace limits must exist.

**Priority and parent journey.** Medium. [M02-F01](#flow-m02-f01--accept-and-dispatch-run).

**User and system flow**

1. Assign an allowed priority class to a deployment or manual run. **System response.** Validate the class against actor grant and persist it on acceptance.
2. Inspect queued runs and priority ordering. **System response.** Show eligible runs, their priority tier, enqueue time and current capacity constraints.
3. Adjust an eligible queued run's priority. **System response.** Authorize the change, update queue metadata safely and write the priority-change audit event.
4. Observe worker dispatch. **System response.** Apply priority and reserved capacity with fairness and quota rules, recording when and why each run begins.

```mermaid
flowchart TD
    A["Accept run with authorized queue class"] --> B["Evaluate capacity and fairness policy"]
    B --> C{"Eligible for dispatch now?"}
    C -->|Yes| D["Assign available worker capacity"]
    C -->|No| E["Keep queued and show wait reason"]
```

**Edge cases and recovery**

- **A workspace tries to assign a restricted critical priority** Reject the change and show permitted classes; leave existing queue position.
- **High-priority bursts risk starving normal jobs** Enforce fairness/aging and reserved quotas rather than allowing indefinite starvation.
- **Run is already claimed by a worker** Priority no longer changes interruption order; explain the running-state restriction.

**Acceptance.** Critical eligible work is dispatched according to its reserved capacity while ordinary work retains bounded fair access and queue changes are auditable.

<a id="feature-02-07"></a>

### Feature 02.07 — Adaptive rate limits

**Purpose and actors.** Ensure operations adapt their concurrency and request pace to provider quotas and observed throttling rather than overwhelming an account.

**Entry and prerequisites.** Connector binding > Rate policy; Run detail > Throttle status. Provider quota scope, account and current policy must be known.

**Priority and parent journey.** High. [M02-F02](#flow-m02-f02--execute-and-recover-failed-steps).

**User and system flow**

1. Configure approved requests-per-window and concurrency bounds for the connector account. **System response.** Store the scoped settings and validate them against workspace/provider caps.
2. Start a set of runs sharing that connector. **System response.** Acquire per-account permits before dispatch and queue work when permits are unavailable.
3. Inspect a throttled attempt or provider Retry-After. **System response.** Update the next eligible time and reduce temporary capacity using bounded adaptation.
4. Observe the recovery as provider capacity stabilizes. **System response.** Gradually restore throughput within policy and record permit waits separately from step execution.

```mermaid
flowchart TD
    A["Step requests connector permit"] --> B["Read account quota and throttle signals"]
    B --> C{"Permit available within limits?"}
    C -->|Yes| D["Dispatch and record quota usage"]
    C -->|No| E["Wait until eligible and update rate"]
```

**Edge cases and recovery**

- **Provider returns 429 without usable reset data** Apply conservative bounded backoff and report source of the estimate.
- **Quota is shared by multiple runs and workers** Use an atomic scoped permit mechanism; do not allocate independently per worker.
- **Quota configuration is changed during active runs** Apply the newly authorized bound to future permits without replaying granted effects.

**Acceptance.** A burst of runs stays under the configured account quota and 429 responses visibly delay subsequent eligible requests.

<a id="feature-02-08"></a>

### Feature 02.08 — Dependencies

**Purpose and actors.** Allow a builder to declare prerequisite workflow completions and show operators why dependent runs wait, unblock or fail.

**Entry and prerequisites.** Editor > Run settings > Dependencies. Parent dependencies refer to authorized published workflows and use a defined business/run identity.

**Priority and parent journey.** High. [M02-F01](#flow-m02-f01--accept-and-dispatch-run).

**User and system flow**

1. Add prerequisite workflows and define required completion outcomes or correlation key. **System response.** Validate dependency targets, permission and direction; reject cycles or impossible matches.
2. Accept a dependent run and inspect its Waiting for dependencies state. **System response.** Resolve already completed prerequisites against the correlation key and register durable wait conditions for the rest.
3. Observe prerequisite terminal outcomes. **System response.** Mark each dependency satisfied or failed, according to the configured outcome rule, and reevaluate readiness.
4. Resolve or cancel blocked prerequisite work from the dependency panel. **System response.** Allow authorized recovery or terminal action and preserve the recorded dependency chain.

```mermaid
flowchart TD
    A["Accept run with dependencies"] --> B["Resolve correlated prerequisite states"]
    B --> C{"All required outcomes satisfied?"}
    C -->|Yes| D["Release run for worker dispatch"]
    C -->|No| E["Wait or display failed prerequisite"]
```

**Edge cases and recovery**

- **Circular prerequisite relation is configured** Reject the cycle and highlight the path causing the dependency conflict.
- **Prerequisite fails or is canceled** Keep dependent run blocked or fail it as configured, offering an explicit authorized recovery action.
- **A duplicate completion notification arrives** Deduplicate by prerequisite run/event identity and release the dependent run only once.

**Acceptance.** The dependent workflow remains waiting until its matched prerequisites meet policy, then becomes eligible exactly once.

<a id="feature-02-09"></a>

### Feature 02.09 — Cost limits

**Purpose and actors.** Protect a run against uncontrolled operation spending by reserving estimated charges before effectful requests and reconciling actual usage.

**Entry and prerequisites.** Deployment or Run settings > Cost cap. Approved cost policy, budget scope and measurable/estimated cost units must be available.

**Priority and parent journey.** High. [M02-F03](#flow-m02-f03--control-spend-and-completion).

**User and system flow**

1. Set run-level maximum cost and the action on approaching or reaching the cap. **System response.** Validate amount, currency and applicable workspace restrictions; store the pinned budget policy.
2. Start a run and monitor available versus reserved/actual spend. **System response.** Reserve a conservative estimate atomically for each eligible chargeable operation.
3. Review a blocked step when its reservation would exceed remaining budget. **System response.** Pause or stop based on policy, show the estimate and request approved increased budget only if allowed.
4. Complete permitted operations and review reconciliation. **System response.** Record actual usage, release unused reservation and prevent double metering on retry.

```mermaid
flowchart TD
    A["Next step requires budget reservation"] --> B["Calculate estimate and available balance"]
    B --> C{"Reservation fits approved cap?"}
    C -->|Yes| D["Reserve execute and reconcile actual charge"]
    C -->|No| E["Pause or stop before dispatch"]
```

**Edge cases and recovery**

- **Operation has no reliable price or open-ended cost** Mark estimate unknown and apply conservative configured policy rather than treating it as free.
- **Parallel operations race for the same remaining budget** Reserve atomically at the run scope, allowing only those within the cap.
- **Actual cost exceeds the original estimate after a confirmed provider effect** Record variance, prevent further dispatch and notify the operator without pretending the charge can be undone.

**Acceptance.** An operation exceeding the remaining budget is never dispatched until an authorized policy change or safe cheaper route permits it.

<a id="feature-02-10"></a>

### Feature 02.10 — Business hours

**Purpose and actors.** Allow builders to restrict selected operations to an approved local working-hours window while keeping the run durable outside that window.

**Entry and prerequisites.** Editor > Run or node schedule restrictions. Timezone and working-hour definition must be configured.

**Priority and parent journey.** Medium. [M02-F01](#flow-m02-f01--accept-and-dispatch-run).

**User and system flow**

1. Set the local timezone, working days and eligible time intervals. **System response.** Validate interval bounds and persist timezone ID and policy on the deployment revision.
2. Start a run outside a permitted window or approach a restricted node. **System response.** Evaluate the local calendar and place the run or node in a durable waiting state with next eligible time.
3. Inspect the wait reason and next scheduled dispatch. **System response.** Display the applied schedule including local time and UTC equivalent; allow authorized cancellation.
4. At the next window, observe dispatch. **System response.** Recheck current eligibility, deadline and cancellation before acquiring execution resources.

```mermaid
flowchart TD
    A["Restricted node becomes eligible"] --> B["Evaluate local business-hour policy"]
    B --> C{"Current time in permitted window?"}
    C -->|Yes| D["Dispatch node normally"]
    C -->|No| E["Wait durably for next open window"]
```

**Edge cases and recovery**

- **Daylight-saving time creates a skipped or repeated local hour** Apply a defined timezone conversion rule and show the resolved UTC instant; do not dispatch twice.
- **A run's deadline occurs before next window** Escalate or terminate based on policy instead of waiting beyond the deadline silently.
- **Operator changes business hours while a run waits** Recalculate only under the applicable authorized policy version and record the new eligibility.

**Acceptance.** Restricted work remains durably waiting outside working hours, shows the next eligible time and dispatches once when the allowed window begins.

<a id="feature-02-11"></a>

### Feature 02.11 — Holiday calendars

**Purpose and actors.** Let administrators manage public holidays and organization closures so restricted operations and recurring schedules honor non-working dates.

**Entry and prerequisites.** Workspace settings > Calendars > choose calendar, then Deployment/Node > Holiday policy. Calendar permission and timezone context apply.

**Priority and parent journey.** Medium. [M02-F01](#flow-m02-f01--accept-and-dispatch-run).

**User and system flow**

1. Create or select a calendar and review imported holidays and organization closures. **System response.** Validate date ranges, timezone applicability and calendar ownership; store its revision.
2. Attach the calendar and holiday behavior to the deployment or selected operations. **System response.** Calculate the eligible schedule using the working-hour policy and pinned calendar reference.
3. Inspect upcoming scheduled occurrence when a holiday overlaps it. **System response.** Display Skipped or Deferred and calculate next eligible instant using the configured behavior.
4. Update closure dates and preview future schedule impact. **System response.** Save a new calendar revision and reconcile future timers safely under the deployment policy.

```mermaid
flowchart TD
    A["Open calendar-constrained occurrence"] --> B["Check local date against closures"]
    B --> C{"Working date available?"}
    C -->|Yes| D["Dispatch according to schedule"]
    C -->|No| E["Skip or defer with next eligible date"]
```

**Edge cases and recovery**

- **Holiday calendar import contains duplicates or conflicting closure ranges** Normalize overlaps and show invalid entries for correction before save.
- **A future closure is added after a timer is scheduled** Reevaluate unclaimed timers according to calendar version policy and audit any change.
- **All upcoming dates are closed within search horizon** Show no future eligible window and escalate rather than schedule an infinite timer.

**Acceptance.** An occurrence falling on a configured closure follows its explicit skip/defer policy and remains auditable with the applied calendar revision.

<a id="feature-02-12"></a>

### Feature 02.12 — Service deadlines

**Purpose and actors.** Track a run's expected completion deadline and escalate when the remaining time or overdue status warrants operator attention.

**Entry and prerequisites.** Deployment > Service deadline; Runs > SLA status. Deadline duration, starting event and escalation policy are required.

**Priority and parent journey.** High. [M02-F01](#flow-m02-f01--accept-and-dispatch-run).

**User and system flow**

1. Define completion target, priority and escalation recipients. **System response.** Persist deadline policy and validate recipient access and allowed actions.
2. Start a run and inspect deadline timestamp and time remaining. **System response.** Calculate absolute deadline from the specified acceptance/start event and record it with the run.
3. Observe at-risk or overdue status. **System response.** Emit a deduplicated notification at configured threshold and expose queue/wait reasons and remaining policy.
4. Cancel, reprioritize or recover the run when authorized. **System response.** Apply the selected action, record decision and final on-time/late outcome.

```mermaid
flowchart TD
    A["Accept run and calculate deadline"] --> B["Monitor completion and wait duration"]
    B --> C{"Completion before deadline?"}
    C -->|Yes| D["Record on-time outcome"]
    C -->|No| E["Escalate overdue run and record status"]
```

**Edge cases and recovery**

- **A run is blocked by dependency or business hours beyond target** Show the specific wait reason and escalate at policy threshold, without hiding the SLA miss.
- **Notification is retried or received twice** Use run ID, threshold and deadline revision as stable alert identity.
- **Deadline changes while run is active** Require authorized adjustment and preserve original and adjusted values instead of rewriting history.

**Acceptance.** A run that exceeds its deadline produces one actionable escalation and retains its original deadline and terminal timing evidence.

<a id="feature-02-13"></a>

### Feature 02.13 — Compensating actions

**Purpose and actors.** Define an explicit compensating action for supported reversible external effects and invoke it during authorized recovery when the primary operation succeeded but later work failed.

**Entry and prerequisites.** Editor > Node recovery policy > Compensation; Runs > Eligible compensation. The original confirmed operation must have a known reversibility contract.

**Priority and parent journey.** High. [M02-F02](#flow-m02-f02--execute-and-recover-failed-steps).

**User and system flow**

1. Configure compensating operation, required original result fields and allowed conditions. **System response.** Validate credentials, input contract, side-effect class and whether approval is required.
2. Inspect a failed run after an earlier confirmed reversible effect. **System response.** List completed eligible effects and proposed compensation order, preserving original identifiers.
3. Review and authorize an eligible compensation plan. **System response.** Reconcile confirmed effect status and reserve a distinct compensation identity linked to the original effect.
4. Execute compensation and inspect its result. **System response.** Append separate attempts/outcome and update recovery state; stop or escalate uncertain compensation.

```mermaid
flowchart TD
    A["Review confirmed reversible effect"] --> B["Validate linked compensation operation and grant"]
    B --> C{"Compensation safe and approved?"}
    C -->|Yes| D["Dispatch once and record reversal result"]
    C -->|No| E["Escalate or leave original effect recorded"]
```

**Edge cases and recovery**

- **Original effect is uncertain or non-reversible** Do not attempt a generic reversal; show manual reconciliation required.
- **Compensation succeeds but its acknowledgement is lost** Check its stable operation identity/provider result before retry.
- **A later step that depends on the original effect already succeeded** Show affected effects and require a reviewed compensation order rather than undoing blindly.

**Acceptance.** An eligible confirmed write can be compensated exactly once, while original and reversal evidence remain separately accessible.

<a id="feature-02-14"></a>

### Feature 02.14 — Worker allocation

**Purpose and actors.** Route work to worker pools capable of executing required resource-heavy or restricted activities while respecting queue and workspace allocation limits.

**Entry and prerequisites.** Deployment > Worker requirements / Operations > Worker pools. Worker capability profile and workspace limits are configured.

**Priority and parent journey.** Medium. [M02-F01](#flow-m02-f01--accept-and-dispatch-run).

**User and system flow**

1. Choose the allowed execution profile or declare job requirements such as memory, browser or connection locality. **System response.** Validate requirements against supported pool capabilities and workspace policy.
2. Accept and inspect run in Queued state. **System response.** Match eligible tasks to healthy worker pools and display unavailable capabilities or capacity constraints.
3. Adjust allowed routing while the run is still queued. **System response.** Authorize change and reevaluate the pool match without creating duplicate claims.
4. Observe assigned worker and progress. **System response.** Lease work durably to one eligible worker and record pool/attempt identity for recovery.

```mermaid
flowchart TD
    A["Queue operation with resource profile"] --> B["Match healthy worker pool and capacity"]
    B --> C{"Eligible worker available?"}
    C -->|Yes| D["Lease task once to approved pool"]
    C -->|No| E["Keep queued and show missing capability"]
```

**Edge cases and recovery**

- **No worker pool satisfies requested capability** Show unschedulable reason and allow an authorized profile change or cancellation.
- **Worker disappears after claiming work** Expire its lease using durable attempt state and reconcile any external effect before reassignment.
- **A generic worker has capacity but lacks account locality permission** Do not route restricted activity there.

**Acceptance.** A browser/resource-heavy job cannot be assigned to the basic worker pool and becomes eligible only when the matching authorized pool is healthy.

<a id="feature-02-15"></a>

### Feature 02.15 — Completion forecasts

**Purpose and actors.** Show operators a forecast of run completion using current queue, remaining steps and applicable historical timing, including uncertainty.

**Entry and prerequisites.** Runs > Forecast or Operations > Queue. Current run progress and retained comparable timing evidence must be accessible.

**Priority and parent journey.** Medium. [M02-F03](#flow-m02-f03--control-spend-and-completion).

**User and system flow**

1. Open queue forecast for the selected run. **System response.** Use current backlog, queue priority, dependencies and known execution profile to estimate wait time.
2. Inspect estimated step durations and confidence or range. **System response.** Use comparable historical versions/contracts, separate unresolved external waits and identify missing measurements.
3. Observe progress or queue changes. **System response.** Recompute the forecast after material state changes and show its calculation timestamp.
4. Review an at-risk forecast against the service deadline. **System response.** Flag estimated risk and allow the operator to inspect actual blockers or use authorized controls.

```mermaid
flowchart TD
    A["Open current run forecast"] --> B["Combine queue and comparable timing evidence"]
    B --> C{"Sufficient comparable evidence?"}
    C -->|Yes| D["Show range and deadline risk"]
    C -->|No| E["Show unknown estimate and blockers"]
```

**Edge cases and recovery**

- **New workflow version lacks comparable history** Use explicit unknown or broad baseline with low confidence instead of precise fabricated ETA.
- **Run depends on external human or provider response** Exclude unscheduled wait from deterministic finish claim and label forecast conditional.
- **Queue priority or active worker capacity changes suddenly** Refresh the calculation and retain prior timestamp for comparison.

**Acceptance.** Forecast changes as the queue or execution advances, indicates uncertainty and never presents unavailable timing evidence as a guaranteed completion date.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M02-F01 — Accept and dispatch run

![Functional flow diagram and primary screen wireframe for Accept and dispatch run](../assets/m02-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Run settings | Set priority, dependencies, business hours, holidays and deadline. | Validate time zone, cycles, policy and worker class; store config. |
| 2. Trigger activation | Activate and receive an authorized event. | Deduplicate event, snapshot version, commit run plus outbox before dispatch. |
| 3. Queue status | Inspect queued/dependency state. | Start one Temporal workflow by run ID; wait durably for dependencies/allowed time. |
| 4. Queue status | Watch entry into running or deadline breach. | Allocate worker class, record state events, enforce deadline. |

### Error and alternate path

- **Condition:** Duplicate event, offline worker or unmet dependency.
- **Recovery:** Return existing run for duplicate; preserve queued or waiting state and show reason.

**Acceptance check.** Duplicate delivery and dispatcher restart produce a single persisted run.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/deployments | List deployments |
| POST /v1/workspaces/{workspace_id}/deployments | Create deployment |
| PATCH /v1/workspaces/{workspace_id}/deployments/{id} | Update deployment |
| GET /v1/workspaces/{workspace_id}/triggers | List triggers |
| POST /v1/workspaces/{workspace_id}/triggers | Create trigger |
| PATCH /v1/workspaces/{workspace_id}/triggers/{id} | Update trigger |
| GET /v1/workspaces/{workspace_id}/schedules | List schedules |
| POST /v1/workspaces/{workspace_id}/schedules | Create schedule |
| PATCH /v1/workspaces/{workspace_id}/schedules/{id} | Update schedule |
| GET /v1/workspaces/{workspace_id}/inbound-events | List inbound events |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |

**Related target entities:** deployments, triggers, schedules, inbound_events, runs, outbox.

**Interface details still to define.**

- Outbox is an internal persisted dispatch table, with no public outbox CRUD route.

**Feature groups covered** — 02.05, 02.06, 02.08, 02.10, 02.11, 02.12, 02.14.

## Flow M02-F02 — Execute and recover failed steps

![Functional flow diagram and primary screen wireframe for Execute and recover failed steps](../assets/m02-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Timeline | Observe current step and inputs. | Resolve pinned node, evaluate mappings, dispatch activity and persist attempts/checkpoint. |
| 2. Failure detail | Inspect transient, rate-limit or ambiguous provider failure. | Classify errors, apply backoff and attempt budget; record uncertain outcomes. |
| 3. Recovery | Choose retry, resume or approved fallback. | Reconcile external receipt by logical key; resume compatible checkpoint with approved alternative. |
| 4. Recovery | Approve compensation or stop if remediation fails. | Execute defined reversible compensation or escalate to human review; append final state. |

### Error and alternate path

- **Condition:** Worker loses response after CRM write.
- **Recovery:** Check external status before retry. Pause for operator if uncertain.

**Acceptance check.** Worker restarts recover without a duplicate customer message or CRM row.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |
| POST /v1/workspaces/{workspace_id}/runs/{id}/retry | Retry a failed run |
| GET /v1/workspaces/{workspace_id}/run-steps | List run steps |
| GET /v1/workspaces/{workspace_id}/step-attempts | List step attempts |
| GET /v1/workspaces/{workspace_id}/run-events | List run events |
| GET /v1/workspaces/{workspace_id}/incidents | List incidents |
| POST /v1/workspaces/{workspace_id}/incidents | Create incident |
| PATCH /v1/workspaces/{workspace_id}/incidents/{id} | Update incident |

**Related target entities:** runs, run_steps, step_attempts, run_events, incidents.

**Feature groups covered** — 02.01, 02.02, 02.03, 02.04, 02.07, 02.13.

## Flow M02-F03 — Control spend and completion

![Functional flow diagram and primary screen wireframe for Control spend and completion](../assets/m02-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Run controls | Set run/spend cap. | Validate against workspace quota and check before chargeable actions. |
| 2. Forecast | Inspect predicted completion. | Estimate from queue and duration history; disclose uncertainty. |
| 3. Incident | When limit is near choose allowed pause/stop/escalate. | Signal workflow durably, preserve completed steps. |
| 4. Incident | Approve continuation or close. | Recheck grants and budget, resume or terminate and record ledger. |

### Error and alternate path

- **Condition:** Actual spend exceeds estimate or missing price.
- **Recovery:** Apply configured conservative policy and stop further chargeable operations if needed.

**Acceptance check.** Budget pause remains effective through worker restart and only authorized continuation resumes it.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |
| GET /v1/workspaces/{workspace_id}/incidents | List incidents |
| POST /v1/workspaces/{workspace_id}/incidents | Create incident |
| PATCH /v1/workspaces/{workspace_id}/incidents/{id} | Update incident |
| GET /v1/workspaces/{workspace_id}/run-events | List run events |

**Related target entities:** runs, usage_ledger, incidents, run_events.

**Feature groups covered** — 02.09, 02.15.

## Rules, state and acceptance

- PostgreSQL records accepted run and projections; Temporal owns durable execution. Each external effect has a logical idempotency key and separately recorded attempts.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M02-F01 — Duplicate delivery and dispatcher restart produce a single persisted run.
- [ ] M02-F02 — Worker restarts recover without a duplicate customer message or CRM row.
- [ ] M02-F03 — Budget pause remains effective through worker restart and only authorized continuation resumes it.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 5](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 05 Reviews & deployment, 08 Triggers, schedules & forms, 09 Runtime & dispatch, 10 Steps, retries & incidents, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
