# 15. Browser automation & RPA Studio

**Planned release:** R4  |  **Module priority:** High  |  **Feature groups:** 8

Automate authorized browser tasks in applications that lack a suitable API. Robotic process automation (RPA) records and replays a defined sequence of actions.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | RPA builder, operator, authorized account owner |
| Entry point | Workspace > RPA Studio > New recipe |
| Prerequisites | Approved site/account, isolated runner and allowed origins |
| Lifecycle | Recipe draft → Recorded → Tested → Approved → Running → Succeeded/Failed/Review |
| Relevant sprint tasks | R4 browser automation |
| Current repository baseline | No RPA implementation. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [02. Workflow execution engine](./02-workflow-execution-engine.md), [04. Integration management](./04-integration-management.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [06. Credentials & security](./06-credentials-security.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md), [20. Local desktop automation agent](./20-local-desktop-automation-agent.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

An authorized automation builder enters Browser Automation > Recipes and chooses an approved account/browser session. The user records and validates a scoped recipe, runs an isolated test, then schedules or dispatches it to cloud or approved local runner.

```mermaid
flowchart TD
    A["Open recipe and choose permitted browser context"] --> B["Record steps and edit selectors, inputs and evidence controls"]
    B --> C{"Recipe safe, scoped and preview valid?"}
    C -->|Yes| D["Run isolated test and inspect per step evidence"]
    C -->|No| E["Correct invalid origin, selector or missing consent"]
    E --> B
    D --> F["Schedule approved job or route to authorized local runner"]
    F --> G["Review result or reconcile uncertain side effects"]
```

Recorder, actions, session controls and selector assistance (15.01, 15.02, 15.04, 15.07) create the versioned recipe. File/evidence handling, scheduling and failures (15.03, 15.05, 15.06) govern execution. Local execution (15.08) is an alternate runner choice with the same permissions, evidence and job completion contract.

The grouped journeys below provide the screen wireframes and domain handoffs. Each feature is detailed separately after the feature coverage table.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [15.01 Recorder](#feature-15-01) | Capture a permitted browser session as editable steps. Replay the sequence in a visual browser with pause and resume controls. | High | M15-F01 |
| [15.02 Page actions](#feature-15-02) | Navigate, switch tabs, click elements, fill forms, select options and wait for a page condition. | High | M15-F01 |
| [15.03 Files & evidence](#feature-15-03) | Upload and download files, retrieve PDFs, extract table rows and capture redacted screenshots. | High | M15-F02 |
| [15.04 Session controls](#feature-15-04) | Isolate accounts between runs. Pause for an authorized person to complete authentication challenges. | High | M15-F01 |
| [15.05 Scheduling](#feature-15-05) | Run browser jobs on a schedule in isolated cloud workers. Bind each job to approved sites and permitted accounts. | High | M15-F02 |
| [15.06 Failure handling](#feature-15-06) | Capture the failed step, retain permitted evidence and resume from a safe checkpoint after review. | High | M15-F02 |
| [15.07 Selector assistance](#feature-15-07) | Recommend replacement page elements when the layout changes. Ask the user to verify a changed target before replay. | Medium | M15-F01 |
| [15.08 Local execution](#feature-15-08) | Route work to an approved desktop agent and retain an access-controlled session recording where policy permits. | Medium | M15-F03 |

## Individual feature flows

<a id="feature-15-01"></a>

### Feature 15.01 — Recorder

**Purpose and scope.** Capture a permitted browser session as editable steps. Replay the sequence in a visual browser with pause and resume controls.

**Actor, entry and prerequisites.** Builder opens Recipes > New recording. Approved browser session, origins, account and step recording consent required.

**Priority and parent journey.** High, M15-F01.

**User-side flow**

1. **Choose browser context, sites and evidence permissions, then Start.** Allocate isolated session with record indicator and origin policy.
2. **Navigate and perform permitted clicks, typed inputs and selections.** Capture action, locator, tab and condition, replacing sensitive fields with protected input placeholders.
3. **Pause recording, inspect steps and resume, then stop.** Preserve step order, mark ambiguous targets and ask about sanitization before saving.
4. **Edit one captured step and replay test using synthetic input.** Validate scope and locator; show browser preview, pause/resume state and per-step result.

```mermaid
flowchart TD
    A["Choose authorized session and recording scope"] --> B["Capture and sanitize editable steps"]
    B --> C{"Recording and replay targets valid?"}
    C -->|Yes| D["Save validated recipe draft and test playback"]
    C -->|No| E["Review prohibited step or ambiguous selector"]
    E --> B
    D --> F["Inspect replay result and pinned revision"]
```

**System behavior and state.** Store ordered recipe draft actions, stable locator/context references and consent/evidence policy. Capture only permitted data, and enforce permission checks during each replay action.

**Edge cases and recovery**

- Recording captures credential input. Suppress sensitive value/recording frame and ask for connection input reference.
- User navigates outside approved origin. Stop recording action, show blocked origin and require separate approved scope before continuing.

**Acceptance check.** Record navigation, click and mapped field actions, pause/resume replay and save sanitized recipe steps with no secret values.

<a id="feature-15-02"></a>

### Feature 15.02 — Page actions

**Purpose and scope.** Navigate, switch tabs, click elements, fill forms, select options and wait for a page condition.

**Actor, entry and prerequisites.** Recipe author opens Recipe editor > Step configuration after selecting authorized browser context and permitted origins.

**Priority and parent journey.** High, M15-F01.

**User-side flow**

1. **Choose Navigate, Switch tab, Click, Fill, Select or Wait.** Render action-specific URL, tab, locator and input controls.
2. **Configure mapped value or page condition and timeout, inspect target element.** Validate against approved origin, field and locator rules; preview exact target and expected navigation.
3. **Use Test step in isolated browser.** Execute bounded action and show observed page/tab state and success or timeout with redacted evidence.
4. **Confirm edited sequence.** Save versioned action definitions and revalidate downstream tab/element references.

```mermaid
flowchart TD
    A["Choose browser action and target"] --> B["Configure input and wait condition"]
    B --> C{"Action and target within permitted scope?"}
    C -->|Yes| D["Test action in isolated browser"]
    C -->|No| E["Reject unsafe target or missing locator"]
    E --> B
    D --> F["Save corrected ordered step"]
```

**System behavior and state.** Proposed typed browser step defines allowed origins, stable tab alias, selector/value binding and timeout. Runner checks current location and element uniqueness immediately before acting.

**Edge cases and recovery**

- Target appears multiple times. Block ambiguous click and request explicit selection rather than first-match behavior.
- A page condition never arrives or navigation creates unapproved origin. Timeout/block with snapshot according to evidence policy; don't perform next unsafe action.

**Acceptance check.** Preview and run permitted multi-tab navigate, fill, select and wait actions, detecting ambiguous target and timeout without unintended click.

<a id="feature-15-03"></a>

### Feature 15.03 — Files & evidence

**Purpose and scope.** Upload and download files, retrieve PDFs, extract table rows and capture redacted screenshots.

**Actor, entry and prerequisites.** Operator enters Recipe > File and evidence settings then Job detail > Artifacts. Approved local/cloud storage scope, file and screenshot policy required.

**Priority and parent journey.** High, M15-F02.

**User-side flow**

1. **Configure upload source, download destination, PDF/table extraction and screenshot permissions.** Form displays allowed file refs, size/type limits, table schema and redaction regions.
2. **Run recipe or dry run with allowed inputs.** Runner reads approved upload reference, validates downloaded artifact and records table/PDF extraction with scoped output ref.
3. **Inspect evidence panel.** Show redacted screenshots, file metadata and extracted rows; downloadable links require current permission.
4. **Approve or export output artifact to workflow.** Persist accepted file/evidence refs and record downstream binding without exposing inaccessible original content.

```mermaid
flowchart TD
    A["Configure allowed file and evidence scope"] --> B["Execute and capture redacted artifacts"]
    B --> C{"File, content and export policy valid?"}
    C -->|Yes| D["Make permitted artifact available"]
    C -->|No| E["Quarantine oversized or sensitive output and review"]
    E --> B
    D --> F["Bind approved artifact to workflow"]
```

**System behavior and state.** Runner stores scoped object references, checksum/type/size and per-step provenance. Evidence redaction runs before persistence, and reads recheck grants/retention policy.

**Edge cases and recovery**

- Downloaded file fails type/scan checks. Quarantine, display safe metadata and block downstream use.
- Screenshot includes protected field or user loses access. Redact before saving and withhold download when current grant fails.

**Acceptance check.** Recipe downloads a permitted PDF, extracts expected rows and stores redacted screenshots, while rejected file/evidence cannot reach workflow output.

<a id="feature-15-04"></a>

### Feature 15.04 — Session controls

**Purpose and scope.** Isolate accounts between runs. Pause for an authorized person to complete authentication challenges.

**Actor, entry and prerequisites.** Recipe operator opens Session controls or active Jobs > Authentication required. Approved account profile and authorized sign-in actor must exist.

**Priority and parent journey.** High, M15-F01.

**User-side flow**

1. **Choose isolated account/profile and allowed sites before run.** Runner creates separate browser context/cookie jar and binds session policy, with no other-account access.
2. **Observe paused run requiring MFA or authentication challenge.** Show human intervention request with reason and authorized actor, pausing automated interaction.
3. **Authorized user completes provider's interactive challenge in isolated session.** System resumes only after verified page state; protected input and auth materials remain excluded from logs/recording.
4. **Close run and inspect session disposition.** Revoked/expired sessions terminate; retention/cleanup follows account policy with sanitized audit.

```mermaid
flowchart TD
    A["Choose isolated account session"] --> B["Run until authorized sign in challenge"]
    B --> C{"Authentication and account scope verified?"}
    C -->|Yes| D["Resume allowed next recipe step"]
    C -->|No| E["Wait for authorized person or end session"]
    E --> B
    D --> F["Close context according to retention"]
```

**System behavior and state.** Bind browser context to account, job and allowed origins, not shared profile. Authentication wait is durable; session disposal and revocation enforce current authorization.

**Edge cases and recovery**

- Account mismatch or wrong user attempts challenge. Reject handoff, keep paused and do not expose credentials.
- Credential/session expires mid-run. Pause for approved reauth; timeout or revoked account terminates rather than reusing another actor's cookies.

**Acceptance check.** Concurrent runs using different accounts cannot see each other's sessions; human challenge pauses automation and resumes only after approved sign-in.

<a id="feature-15-05"></a>

### Feature 15.05 — Scheduling

**Purpose and scope.** Run browser jobs on a schedule in isolated cloud workers. Bind each job to approved sites and permitted accounts.

**Actor, entry and prerequisites.** Recipe owner enters Recipes > Approved version > Schedule. Passing isolated test, approved site/account, timezone and runner quota required.

**Priority and parent journey.** High, M15-F02.

**User-side flow**

1. **Select recurring cadence or one-off time and timezone.** Preview next occurrences and detect ambiguous time/overlap settings.
2. **Choose approved account, isolated cloud runner and concurrency/missed-run policy.** Check capabilities and current quota; show test evidence and approval status for recipe digest.
3. **Activate schedule and inspect scheduler list.** Store trigger pinned to approved recipe version, allowed site/account and bounded admission policy.
4. **Open scheduled run detail.** Dispatch at eligible interval, recheck permissions on claim and display queued/running/blocked completion metrics.

```mermaid
flowchart TD
    A["Choose tested recipe version and schedule"] --> B["Preview timing, account and worker budget"]
    B --> C{"Version and execution grants eligible?"}
    C -->|Yes| D["Activate recurring trigger and dispatch isolated job"]
    C -->|No| E["Block setup or queued occurrence and resolve"]
    E --> B
    D --> F["Inspect run history and next occurrence"]
```

**System behavior and state.** Scheduler persists trigger version, occurrence logical ID, runner policy and missed-run rules. Dispatch deduplicates each occurrence and rechecks site/account/worker scope.

**Edge cases and recovery**

- Recipe changes after schedule approval. Keep schedule pinned until approved update, never switch silently.
- Account access revoked or queue reaches concurrency limit at firing time. Block or delay according to configured policy and record skipped occurrence.

**Acceptance check.** Schedule a daily synthetic browser job using authorized account, observe timezone-correct run, and reject job claim after access revoked.

<a id="feature-15-06"></a>

### Feature 15.06 — Failure handling

**Purpose and scope.** Capture the failed step, retain permitted evidence and resume from a safe checkpoint after review.

**Actor, entry and prerequisites.** Operator opens Job detail > Failed step. A stopped or uncertain browser job and permission to inspect redacted evidence required.

**Priority and parent journey.** High, M15-F02.

**User-side flow**

1. **Select failure from timeline.** Display exact failed locator/action, attempt, error classification and available redacted screenshot or page state.
2. **Review effect certainty and checkpoint.** Show whether prior action is known complete, failed or uncertain; unsafe retries disabled pending reconciliation.
3. **Inspect proposed repair or resume; authorize safe eligible checkpoint.** Validate same approved recipe version or separately reviewed update, action identity and current account/site grant.
4. **Resume or mark unresolved for review.** Record new attempt and checkpoint, preserve failure trace and move job to Running or Awaiting manual review.

```mermaid
flowchart TD
    A["Inspect failed action and redacted screenshot"] --> B["Identify last verified checkpoint and effect certainty"]
    B --> C{"Safe resume and current grant confirmed?"}
    C -->|Yes| D["Resume eligible step with deduplicated identity"]
    C -->|No| E["Require effect reconciliation or manual review"]
    E --> B
    D --> F["Record attempt and final outcome"]
```

**System behavior and state.** Proposed runner records per-step state, logical effect key, checkpoint and evidence before retry. Uncertain external writes are held and resume records immutable attempt history.

**Edge cases and recovery**

- Timeout after clicking Submit may have produced an external effect. Do not repeat click until provider state is reconciled.
- Changed selector means checkpoint no longer corresponds to intended element. Require human verification and approved recipe update before replay.

**Acceptance check.** A blocked step resumes from last confirmed checkpoint only when safe, while ambiguous already-submitted form is held for reconciliation.

<a id="feature-15-07"></a>

### Feature 15.07 — Selector assistance

**Purpose and scope.** Recommend replacement page elements when the layout changes. Ask the user to verify a changed target before replay.

**Actor, entry and prerequisites.** Recipe builder enters Step editor > Selector assistance after a missing or stale locator. Allowed origin, safe preview session and human approval required.

**Priority and parent journey.** Medium, M15-F01.

**User-side flow**

1. **Choose failing selector and open matched page preview.** Display expected target description, sanitized DOM/accessibility attributes and permitted candidate elements.
2. **Request suggestions after layout change.** Rank candidates using existing locator/context and show reason and confidence, without acting.
3. **Select candidate and visually inspect highlighted element and action intent.** Verify uniqueness and approved origin; ask for explicit confirmation on changed target.
4. **Confirm and run synthetic step test.** Create proposed recipe revision, store old/new selector and reviewer confirmation, only allow release after passing review.

```mermaid
flowchart TD
    A["Inspect stale locator and current page"] --> B["Suggest and visually highlight alternatives"]
    B --> C{"User verifies unique intended target?"}
    C -->|Yes| D["Save confirmed proposed locator revision"]
    C -->|No| E["Keep failed step and request manual selection"]
    E --> B
    D --> F["Run isolated test before approval"]
```

**System behavior and state.** Suggested replacements are hints only, with provenance, old/new locators and approval. Runner does not self-heal live jobs or silently replace action target.

**Edge cases and recovery**

- Several buttons have identical label. Present candidates with structured context; do not automatically choose first.
- Suggested locator points to destructive action or another origin. Block substitution and require explicit permitted action/scope review.

**Acceptance check.** Changed login form selector is suggested, but no click occurs until builder selects unique target and confirms test; original version preserved.

<a id="feature-15-08"></a>

### Feature 15.08 — Local execution

**Purpose and scope.** Route work to an approved desktop agent and retain an access-controlled session recording where policy permits.

**Actor, entry and prerequisites.** Operator enters Job plan > Runner selection for authorized local browser recipe. Owner-consented enrolled device, allowed origins/files and recording policy required.

**Priority and parent journey.** Medium, M15-F03.

**User-side flow**

1. **Select approved recipe version and local runner.** Device inventory displays online state, owner, browser capabilities and consent; ineligible devices disabled.
2. **Review job scope and session recording option.** Validate exact origin/file/account permissions and evidence retention, create unique dispatch/lease if eligible.
3. **Start local job and monitor authenticated progress.** Device claims only matching lease and applies local permissions before each action; show human intervention as needed.
4. **Verify local output and inspect permitted recording.** Store access-controlled artifact reference, reconcile completion once and return result to waiting workflow.

```mermaid
flowchart TD
    A["Select enrolled local runner and recipe version"] --> B["Review capabilities, scope and recording policy"]
    B --> C{"Device owner consent and lease eligible?"}
    C -->|Yes| D["Dispatch and monitor authorized local job"]
    C -->|No| E["Reject or queue pending eligible connection"]
    E --> B
    D --> F["Verify artifacts and finish logical job"]
```

**System behavior and state.** Use signed expiring device lease, capability manifest and per-claim local policy verification. Reconcile authenticated completion/event IDs and store recording separately with grants/retention.

**Edge cases and recovery**

- Device goes offline before claim. Keep job queued only until expiry; report pending without executing stale job on reconnect.
- Consent or recording grant revoked during job. Stop affected actions/recording, return known completion and hold uncertain effects for review.

**Acceptance check.** Authorized local recipe runs on selected device with scoped recording; same job cannot complete twice and others cannot access recording.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M15-F01 — Record permitted browser process

![Functional flow diagram and primary screen wireframe for Record permitted browser process](../assets/m15-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Recipe | Choose authorized browser context and permitted origins. | Create isolated session with scoped runner and account policy; maintain separate cookies. |
| 2. Recorder | Perform permitted clicks, form inputs and navigation. | Capture editable action sequence, selectors, timings and sanitized input placeholders. |
| 3. Editor | Review selectors, data mapping and session controls. | Validate origins, allowed actions, required inputs and evidence policy; mark ambiguous selectors. |
| 4. Recipe | Save draft and author tests. | Pin version of recipe and session requirements, clear temporary recording data per retention. |

### Error and alternate path

- **Condition:** Login requires manual step or page origin/selector changes unexpectedly.
- **Recovery:** Pause for authorized user input; avoid recording passwords. Show selector candidates for review.

**Acceptance check.** Recorded recipe reproduces intended sample navigation without retaining raw credential fields.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/recipes | List recipes |
| POST /v1/workspaces/{workspace_id}/recipes | Create recipe |
| GET /v1/workspaces/{workspace_id}/runner-devices | List runner devices |
| POST /v1/workspaces/{workspace_id}/runner-devices | Create runner device |
| GET /v1/workspaces/{workspace_id}/runner-jobs | List runner jobs |
| POST /v1/workspaces/{workspace_id}/runner-jobs | Dispatch a runner job |

**Related target entities:** recipes, runner_devices, runner_jobs.

**Feature groups covered** — 15.01, 15.02, 15.04, 15.07.

## Flow M15-F02 — Test and automate browser job

![Functional flow diagram and primary screen wireframe for Test and automate browser job](../assets/m15-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Test playback | Run approved recipe with synthetic data. | Dispatch isolated runner using versioned recipe and restricted origin/file access. |
| 2. Evidence | Inspect per-step result, screenshots and generated files. | Redact evidence, store scoped artifact references and mark external side effects and uncertain states. |
| 3. Schedule | After pass set schedule/timezone and concurrency policy. | Create trigger bound to approved recipe and quota; recheck grants at claim. |
| 4. Job detail | Inspect run and choose controlled retry or manual review. | Record attempts, reconcile uncertain page actions and rerun only eligible step/job. |

### Error and alternate path

- **Condition:** Unexpected dialog, selector failure, download outside approved type or provider action uncertain.
- **Recovery:** Stop at safe checkpoint, capture redacted evidence, request review.

**Acceptance check.** Recurring browser job pauses when a selector is no longer valid and leaves a reviewable evidence trail.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/recipes | List recipes |
| POST /v1/workspaces/{workspace_id}/recipes | Create recipe |
| GET /v1/workspaces/{workspace_id}/runner-jobs | List runner jobs |
| POST /v1/workspaces/{workspace_id}/runner-jobs | Dispatch a runner job |
| POST /v1/workspaces/{workspace_id}/runner-jobs/{id}/claim | Claim an assigned job |
| GET /v1/workspaces/{workspace_id}/runner-artifacts | List runner artifacts |
| POST /v1/workspaces/{workspace_id}/runner-artifacts | Create runner artifact |
| GET /v1/workspaces/{workspace_id}/run-events | List run events |

**Related target entities:** recipes, runner_jobs, runner_artifacts, run_events.

**Feature groups covered** — 15.03, 15.05, 15.06.

## Flow M15-F03 — Route job to approved local runner

![Functional flow diagram and primary screen wireframe for Route job to approved local runner](../assets/m15-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Runner selection | Choose local device for authorized private task. | Check enrolled device, owner consent, policy and capability. |
| 2. Job dispatch | Review job version and permitted files/origins, dispatch. | Persist unique job and signed lease; device claims if eligible. |
| 3. Job monitoring | View progress and pending human interaction. | Receive authenticated device events and scoped artifact references. |
| 4. Job completion | Verify output and finish job. | Reconcile completion once, record run state and evidence. |

### Error and alternate path

- **Condition:** Device disconnects or claim expires.
- **Recovery:** Keep durable job pending until valid lease or cancel; do not replay uncertain effects blindly.

**Acceptance check.** Only an enrolled permitted device can claim job and duplicate completion is idempotent.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/runner-devices | List runner devices |
| POST /v1/workspaces/{workspace_id}/runner-devices | Create runner device |
| GET /v1/workspaces/{workspace_id}/runner-jobs | List runner jobs |
| POST /v1/workspaces/{workspace_id}/runner-jobs | Dispatch a runner job |
| POST /v1/workspaces/{workspace_id}/runner-jobs/{id}/claim | Claim an assigned job |
| GET /v1/workspaces/{workspace_id}/runner-artifacts | List runner artifacts |
| POST /v1/workspaces/{workspace_id}/runner-artifacts | Create runner artifact |
| GET /v1/workspaces/{workspace_id}/device-events | List device events |
| POST /v1/workspaces/{workspace_id}/device-events | Create device event |

**Related target entities:** runner_devices, runner_jobs, runner_artifacts, device_events.

**Feature groups covered** — 15.08.

## Rules, state and acceptance

- RPA and browser jobs run in isolated worker/runner sessions. Scope origin, files, evidence and account access per job.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M15-F01 — Recorded recipe reproduces intended sample navigation without retaining raw credential fields.
- [ ] M15-F02 — Recurring browser job pauses when a selector is no longer valid and leaves a reviewable evidence trail.
- [ ] M15-F03 — Only an enrolled permitted device can claim job and duplicate completion is idempotent.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 18](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 06 Connector registry & SDK, 07 Connections & secrets, 08 Triggers, schedules & forms, 09 Runtime & dispatch, 10 Steps, retries & incidents, 24 Desktop, browser & sandbox.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
