# 12. Workflow simulation & testing lab

**Planned release:** R1  |  **Module priority:** Very High  |  **Feature groups:** 8

A builder should be able to prove what a workflow will do without sending a message, charging a payment method or changing production data.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Builder, QA, reviewer, operator |
| Entry point | Editor > Test / Workspace > Testing |
| Prerequisites | Saved draft or version, authorized fixtures, test-only environment |
| Lifecycle | Suite draft → Fixture ready → Running → Passed/Failed/Blocked → Reviewed |
| Relevant sprint tasks | 2.12,3.12,4.11–4.12,5.12,6.2–6.5 |
| Current repository baseline | Starter supports manual sample input and simulated notify. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [02. Workflow execution engine](./02-workflow-execution-engine.md), [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [04. Integration management](./04-integration-management.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [06. Credentials & security](./06-credentials-security.md), [13. Universal Integration Studio](./13-universal-integration-studio.md), [24. Automation migration assistant](./24-automation-migration-assistant.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

A builder or QA reviewer enters Testing from a saved workflow revision. They prepare deterministic evidence in a test-only environment, review the results, and hand off passing evidence to an authorized release reviewer.

```mermaid
flowchart TD
    A["Open testing lab for saved revision"] --> B["Create cases and fixtures and configure mocks"]
    B --> C{"Every reachable effect isolated and case ready?"}
    C -->|Yes| D["Run graph with simulation handlers and failure fixtures"]
    C -->|No| E["Review blocked node or invalid fixture and correct setup"]
    E --> B
    D --> F["Compare results and coverage across versions"]
    F --> G["Evaluate required release checks and submit exact checksum"]
```

Build cases and mocks (12.01–12.03) before injecting failures and recording comparisons (12.04–12.06). Load plans (12.08) are independent isolated tests. Release checks (12.07) use results pinned to the candidate checksum and pass eligible evidence to workflow publication review. A blocked or failed candidate returns to the case editor or workflow draft.

The grouped journeys below provide the screen wireframes and domain handoffs. Each feature is detailed separately after the feature coverage table.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [12.01 Full simulation](#feature-12-01) | Run a complete graph against test connections. Block production writes and label any step that cannot be simulated. | High | M12-F01 |
| [12.02 Test datasets](#feature-12-02) | Generate sample inputs with AI or import custom fixtures. Save expected outputs for positive, negative and boundary cases. | High | M12-F01 |
| [12.03 Service mocks](#feature-12-03) | Stub API responses, payment transactions, email delivery and WhatsApp sends. Inspect the exact outbound request. | High | M12-F01 |
| [12.04 Failure scenarios](#feature-12-04) | Simulate timeouts, rate limits, invalid credentials, provider errors, database outages and duplicate webhooks. | High | M12-F02 |
| [12.05 Regression suite](#feature-12-05) | Replay saved scenarios across versions. Compare routes, outputs and attempted external actions before publication. | High | M12-F02 |
| [12.06 Coverage & history](#feature-12-06) | Show tested branches, missing paths, case outcomes and prior results. Link each failed test to its node. | High | M12-F02 |
| [12.07 Release checks](#feature-12-07) | Require selected tests to pass before publication and expose results to continuous integration pipelines. | High | M12-F03 |
| [12.08 Load testing](#feature-12-08) | Run controlled concurrency and throughput tests against isolated infrastructure. Report queue delay and failure rates. | Medium | M12-F03 |

## Individual feature flows

<a id="feature-12-01"></a>

### Feature 12.01 — Full simulation

**Purpose and scope.** Run a complete graph against test connections. Block production writes and label any step that cannot be simulated.

**Actor, entry and prerequisites.** Builder or QA reviewer opens Editor > Test > New simulation. A saved revision, test environment and permission to use fixtures are required.

**Priority and parent journey.** High, M12-F01.

**User-side flow**

1. **Choose revision and scenario in Simulation setup.** The screen shows graph checksum, test-only environment and reachable-effect inventory before Run is enabled.
2. **Select a fixture and inspect each HTTP, message or payment node in the isolation preview.** The system binds test connections or mock handlers and highlights unsupported effects.
3. **Click Run simulation.** The interpreter dispatches isolated handlers and streams node states and redacted attempted requests.
4. **Review result and open blocked node from the timeline.** Result stores revision, executed route, attempted effects and Passed, Failed or Blocked state. Correct setup and rerun under a new result ID.

```mermaid
flowchart TD
    A["Select saved graph revision"] --> B["Preview isolated effect handlers"]
    B --> C{"Every reachable effect covered?"}
    C -->|Yes| D["Execute graph in simulation mode"]
    C -->|No| E["Block node and require test handler"]
    E --> B
    D --> F["Store redacted simulation result"]
```

**System behavior and state.** Bind revision and fixture version at run creation. The dispatcher denies effects without a simulation adapter and stores isolated traces and outcome references. Unknown effects never fall through to production.

**Edge cases and recovery**

- No mock or test connection exists for a write-capable node. Stop as Blocked before dispatch and link to configuration.
- The selected test connection resolves to a production account. Reject the binding without outbound request.

**Acceptance check.** A graph containing CRM creation and WhatsApp send produces simulated attempts, no actual writes, and a result linked to the saved checksum.

<a id="feature-12-02"></a>

### Feature 12.02 — Test datasets

**Purpose and scope.** Generate sample inputs with AI or import custom fixtures. Save expected outputs for positive, negative and boundary cases.

**Actor, entry and prerequisites.** Builder or QA reviewer enters Testing > Suites > Case > Fixture. The case must declare input and output schemas.

**Priority and parent journey.** High, M12-F01.

**User-side flow**

1. **Choose Import dataset or Generate sample input.** Fixture editor previews candidate rows, source, inferred fields and rejected rows.
2. **Assign positive, negative and boundary labels and map fields.** Validate required types and preview exact inputs.
3. **Set expected output, route and attempted-action assertions.** Highlight missing expectations and store explicit versioned assertions.
4. **Save fixture revision and select a case to run.** Pin reusable dataset reference and row IDs, showing ready or incomplete state.

```mermaid
flowchart TD
    A["Open case fixture editor"] --> B["Import or generate and map rows"]
    B --> C{"Rows and expectations valid?"}
    C -->|Yes| D["Save versioned dataset and assertions"]
    C -->|No| E["Show invalid row and correct mapping"]
    E --> B
    D --> F["Bind dataset to selected suite case"]
```

**System behavior and state.** Persist dataset versions, normalized rows, provenance, row IDs and expectations. Cases reference immutable datasets and previews redact sensitive values.

**Edge cases and recovery**

- Imported CSV omits a required amount. Highlight missing field and prevent executable save until remapped.
- AI-generated samples contain unrealistic IDs or suspected secrets. Flag rows, remove sensitive values and require approval of corrected fixtures.

**Acceptance check.** Import positive, negative and boundary rows, reject invalid data, and rerun the valid pinned revision with unchanged inputs.

<a id="feature-12-03"></a>

### Feature 12.03 — Service mocks

**Purpose and scope.** Stub API responses, payment transactions, email delivery and WhatsApp sends. Inspect the exact outbound request.

**Actor, entry and prerequisites.** QA or builder opens Test case > Mock editor. Operation contract and isolated dispatcher must be available.

**Priority and parent journey.** High, M12-F01.

**User-side flow**

1. **Select HTTP, payment, email or WhatsApp operation to stub.** Load request contract fields and matchable method, URI and arguments.
2. **Enter matching conditions and deterministic response or sequence.** Verify match uniqueness and response body/status against schema.
3. **Run dry case and open Attempted request.** Capture normalized redacted outgoing request and return stub without sending externally.
4. **Review matches and save mock.** Test result links matched rule and attempt number; persist rule revision.

```mermaid
flowchart TD
    A["Choose external operation in mock editor"] --> B["Define response and request match"]
    B --> C{"Unique valid matching stub?"}
    C -->|Yes| D["Return stub response and record attempt"]
    C -->|No| E["Block unmatched or ambiguous operation"]
    E --> B
    D --> F["Save mock revision with trace"]
```

**System behavior and state.** Proposed versioned mock definitions reference operation contracts. Simulation dispatcher evaluates rules and records attempts, redacting authentication material.

**Edge cases and recovery**

- Two rules match the same charge. Show conflicts and require unambiguous matcher before execution.
- Response body fails schema or an unmatched email send is attempted. Record blocked mock mismatch without live fallback.

**Acceptance check.** Configure HTTP 201 and email-send stubs, observe both exact redacted requests and no calls to real providers.

<a id="feature-12-04"></a>

### Feature 12.04 — Failure scenarios

**Purpose and scope.** Simulate timeouts, rate limits, invalid credentials, provider errors, database outages and duplicate webhooks.

**Actor, entry and prerequisites.** QA reviewer enters Test case > Failure scenarios on saved graph with mock handlers.

**Priority and parent journey.** High, M12-F02.

**User-side flow**

1. **Select target operation and failure type such as timeout, HTTP 429, invalid credential or duplicate webhook.** Editor displays affected node and event/attempt scope.
2. **Set sequence, timing, retry count and expected failure or recovery route.** Validate deterministic mocked clock and attempt behavior.
3. **Execute failure case.** Inject fault at exact node/event and record attempts, delay, deduplication and terminal status.
4. **Inspect trace and adjust assertion.** Distinguish recovered, failed, blocked and mismatched outcome; rerun new result against scenario revision.

```mermaid
flowchart TD
    A["Target node or duplicate event"] --> B["Set deterministic fault and expected recovery"]
    B --> C{"Fault setup fits operation contract?"}
    C -->|Yes| D["Inject and record simulated retries"]
    C -->|No| E["Return invalid injection for correction"]
    E --> B
    D --> F["Inspect recovery path and outcome"]
```

**System behavior and state.** Store scenario against immutable case revision. Simulation controls attempts, clock and event identity, preserving deterministic observations.

**Edge cases and recovery**

- Retry-after exceeds test budget. Mark failed or timed out according to explicit policy and show last attempt.
- Duplicate webhook uses different idempotency key. Mark invalid for dedup coverage and ask QA to reuse logical event key.

**Acceptance check.** Injected rate limit followed by success records exact retries, and repeated event yields one logical result without real effects.

<a id="feature-12-05"></a>

### Feature 12.05 — Regression suite

**Purpose and scope.** Replay saved scenarios across versions. Compare routes, outputs and attempted external actions before publication.

**Actor, entry and prerequisites.** QA or release reviewer opens Testing > Suite > Compare. Baseline and candidate must be accessible and cases versioned.

**Priority and parent journey.** High, M12-F02.

**User-side flow**

1. **Choose baseline and candidate checksums.** Show node-contract versions and changed schema warnings.
2. **Select saved cases and expected effect assertions.** Validate both schemas, pin identical inputs and flag obsolete assertions.
3. **Run comparison.** Execute isolated baseline and candidate and compare route, output fields and attempted external effects.
4. **Review diff and mark intended changes through authorized review.** Link changed nodes and store approved assertion revisions without overwriting prior evidence.

```mermaid
flowchart TD
    A["Select baseline and candidate checksum"] --> B["Pin identical cases and effect assertions"]
    B --> C{"Cases compatible with both versions?"}
    C -->|Yes| D["Execute isolated runs and calculate diff"]
    C -->|No| E["Resolve schema or expectation incompatibility"]
    E --> B
    D --> F["Store comparison and review changes"]
```

**System behavior and state.** Pin graph versions, input and assertion versions. Compare normalized outputs, paths and attempted-effect identifiers, then persist evidence and decisions.

**Edge cases and recovery**

- Candidate removes a fixture field. Show incompatible row and require updated assertion; skipped case never passes.
- Payloads match but candidate attempts an extra payment. Effect comparison fails and links added node.

**Acceptance check.** Same fixtures catch an additional simulated payment before publication, retaining baseline result.

<a id="feature-12-06"></a>

### Feature 12.06 — Coverage & history

**Purpose and scope.** Show tested branches, missing paths, case outcomes and prior results. Link each failed test to its node.

**Actor, entry and prerequisites.** Builder, QA or reviewer opens Testing > Results > Coverage after cases run on a particular revision.

**Priority and parent journey.** High, M12-F02.

**User-side flow**

1. **Choose revision and suite.** Aggregate passed, failed, blocked and missing cases using matching checksum only.
2. **Select Show branches.** Display tested edges and missing feasible paths with case links and unsupported markers.
3. **Open failing path.** Show expected vs actual, redacted trace and exact node/version history.
4. **Rerun corrected case or add missing path case.** Append new result and recalculate coverage without replacing prior failures.

```mermaid
flowchart TD
    A["Select revision and coverage window"] --> B["Map results to graph nodes and edges"]
    B --> C{"Every required branch observed?"}
    C -->|Yes| D["Show verified branch coverage"]
    C -->|No| E["Highlight missing or unsupported path"]
    E --> B
    D --> F["Open node evidence and update cases"]
```

**System behavior and state.** Calculate proposed coverage from recorded visited node/edge IDs for revision and suite. Expose denominator, unsupported policy and append-only results.

**Edge cases and recovery**

- Prior revision used same node name but changed ID. Coverage does not transfer to new graph without matching identity/revision.
- Blocked scenario never reaches downstream branch. Display missing or blocked, not covered.

**Acceptance check.** Dashboard identifies untested branch and failed node, deep-links evidence and retains prior failure after rerun.

<a id="feature-12-07"></a>

### Feature 12.07 — Release checks

**Purpose and scope.** Require selected tests to pass before publication and expose results to continuous integration pipelines.

**Actor, entry and prerequisites.** Release owner opens Editor > Publish > Required checks. Candidate revision and project policy must exist.

**Priority and parent journey.** High, M12-F03.

**User-side flow**

1. **Select required suites and thresholds.** Policy displays mandatory cases and allowed blocked/skipped status.
2. **Trigger checks or view evidence.** Attach only matching checksum, fixtures and policy revision; show stale, missing or passing evidence.
3. **Open failed gate.** Link assertion or missing path and return to Testing or draft editor.
4. **Request publication after checks pass.** Server rechecks exact checksum and policy, records gate decision and hands evidence to publication or CI.

```mermaid
flowchart TD
    A["Review release policy for candidate"] --> B["Collect exact revision test evidence"]
    B --> C{"Required checks satisfied?"}
    C -->|Yes| D["Authorize candidate release review"]
    C -->|No| E["Block publish and link failing or stale check"]
    E --> B
    D --> F["Attach signed-off evidence to release"]
```

**System behavior and state.** Release checks depend on policy version plus candidate checksum and immutable test results. Proposed publication integration enforces gate server-side with scoped CI status.

**Edge cases and recovery**

- Graph edited after passing result. Checksum mismatch returns gate to Pending checks.
- CI retries callback or submits evidence for wrong revision. Reject mismatch and deduplicate matching result identity.

**Acceptance check.** Required failing case blocks UI and API publish; exact candidate's completed evidence allows review and appears in CI output.

<a id="feature-12-08"></a>

### Feature 12.08 — Load testing

**Purpose and scope.** Run controlled concurrency and throughput tests against isolated infrastructure. Report queue delay and failure rates.

**Actor, entry and prerequisites.** QA or infrastructure operator enters Testing > Load plan. Approved isolated capacity and quota are required.

**Priority and parent journey.** Medium, M12-F03.

**User-side flow**

1. **Choose revision, synthetic input, concurrency, throughput and duration.** Show workload estimate, quota and isolated queue/worker pool.
2. **Review resource and effect isolation.** Preflight checks capacity, synthetic data and no production credentials before Run enabled.
3. **Start controlled load.** Scheduler meters admission and shows queue delay, completion time, failure rate and cancellation controls.
4. **Stop or review summary.** Cancel outstanding synthetic work safely or mark completion and record measured metrics.

```mermaid
flowchart TD
    A["Set synthetic workload and concurrency"] --> B["Inspect quota and isolated worker pool"]
    B --> C{"Isolation and capacity approved?"}
    C -->|Yes| D["Run throttled workload and collect metrics"]
    C -->|No| E["Block plan or reduce workload"]
    E --> B
    D --> F["Record completed or stopped load report"]
```

**System behavior and state.** Proposed load plan stores immutable revision, concurrency policy and duration. Isolated scheduler admits synthetic jobs and correlates measurements to unique run.

**Edge cases and recovery**

- Requested concurrent jobs exceed quota. Show allowed capacity and require reduction or quota approval.
- Queue becomes shared or failure crosses stop threshold. Stop admission, show cancelled/in-progress counts and preserve report.

**Acceptance check.** Run bounded synthetic concurrency and produce throughput, delay and failure metrics with no production worker or provider targeted.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M12-F01 — Build safe simulation case

![Functional flow diagram and primary screen wireframe for Build safe simulation case](../assets/m12-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Test suite | Choose saved graph revision and create positive/negative/boundary case. | Pin checksum, node contracts and environment; create case record. |
| 2. Fixture editor | Upload sample dataset or ask assistant; define expected output and actions. | Validate fixture schema, sanitize secrets and link fixture version; mark undefined expectation. |
| 3. Mock editor | Configure HTTP/email/payment/WhatsApp response stubs. | Intercept every side-effect operation; validate mock schema, block real production writes and unknown operations. |
| 4. Simulation run | Start case and inspect simulated requests. | Execute same interpreter in isolated mode; record observed route, outputs, blocked operations and redacted request trace. |

### Error and alternate path

- **Condition:** A node has no simulation implementation or fixture mismatches schema.
- **Recovery:** Mark case Blocked with node reference. Require approved mock or fixture correction.

**Acceptance check.** Simulated message/payment/CRM writes never reach live providers and expected output is testable.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/test-suites | List test suites |
| POST /v1/workspaces/{workspace_id}/test-suites | Create test suite |
| PATCH /v1/workspaces/{workspace_id}/test-suites/{id} | Update test suite |
| GET /v1/workspaces/{workspace_id}/test-cases | List test cases |
| POST /v1/workspaces/{workspace_id}/test-cases | Create test case |
| PATCH /v1/workspaces/{workspace_id}/test-cases/{id} | Update test case |
| GET /v1/workspaces/{workspace_id}/pinned-examples | List pinned examples |
| POST /v1/workspaces/{workspace_id}/pinned-examples | Create pinned example |
| PATCH /v1/workspaces/{workspace_id}/pinned-examples/{id} | Update pinned example |
| GET /v1/workspaces/{workspace_id}/test-cases/{id} | Get test case |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |

**Related target entities:** test_suites, test_cases, pinned_examples, workflows.

**Interface details still to define.**

- Pinned examples exist; fixture schema and reusable dataset lifecycle need agreement.
- The test-case contract is available; explicit mock response rules and isolated dispatch behavior require definition.

**Feature groups covered** — 12.01, 12.02, 12.03.

## Flow M12-F02 — Exercise failures and compare versions

![Functional flow diagram and primary screen wireframe for Exercise failures and compare versions](../assets/m12-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Case editor | Inject timeout, throttling, invalid credentials, duplicate event or outage. | Create deterministic fixture responses and failure sequence without live access. |
| 2. Suite execution | Replay against selected baseline and candidate. | Pin inputs across both, run isolated and record branch outcomes, expected effects and attempts. |
| 3. Coverage | Review outputs, branch and effect comparison. | Calculate tested/missing paths, distinguish unsupported case and actual failure. |
| 4. Failure detail | Open failing node or fix mock and rerun. | Link editor to exact version/node; record new results without overwriting prior run. |

### Error and alternate path

- **Condition:** Candidate schema changed or expected fixture obsolete.
- **Recovery:** Show compatibility issue and require updated explicit expectations.

**Acceptance check.** Regression suite catches route or attempted external effect changes between versions.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/test-cases | List test cases |
| POST /v1/workspaces/{workspace_id}/test-cases | Create test case |
| PATCH /v1/workspaces/{workspace_id}/test-cases/{id} | Update test case |
| GET /v1/workspaces/{workspace_id}/test-results | List test results |
| POST /v1/workspaces/{workspace_id}/test-results | Execute a test case |
| GET /v1/workspaces/{workspace_id}/test-suites | List test suites |
| POST /v1/workspaces/{workspace_id}/test-suites | Create test suite |
| PATCH /v1/workspaces/{workspace_id}/test-suites/{id} | Update test suite |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |

**Related target entities:** test_cases, test_results, test_suites, runs.

**Feature groups covered** — 12.04, 12.05, 12.06.

## Flow M12-F03 — Gate publishing and test concurrency

![Functional flow diagram and primary screen wireframe for Gate publishing and test concurrency](../assets/m12-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Release checks | Select required suites and pass criteria. | Store policy against version scope, including permitted unsupported operations. |
| 2. Load plan | Choose isolated concurrency limit and duration. | Validate isolated infrastructure and quota, run synthetic workload, collect queue and failure metrics. |
| 3. Review | Inspect required test results and evidence. | Check exact revision/checksum, policy coverage and load outcomes; block if not satisfied. |
| 4. Review | Submit or publish eligible version. | Attach evidence to review/deployment and keep gate state linked. |

### Error and alternate path

- **Condition:** Revision changes or load test impacts shared environment.
- **Recovery:** Invalidate matching gate, stop workload, and reconfigure isolated test resources.

**Acceptance check.** Required test failing blocks version publication, and passed tests from older revisions do not bypass gate.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/test-suites | List test suites |
| POST /v1/workspaces/{workspace_id}/test-suites | Create test suite |
| PATCH /v1/workspaces/{workspace_id}/test-suites/{id} | Update test suite |
| GET /v1/workspaces/{workspace_id}/test-results | List test results |
| POST /v1/workspaces/{workspace_id}/test-results | Execute a test case |

**Related target entities:** test_suites, test_results.

**Interface details still to define.**

- reviews has no dedicated matching operation in the selected domains. Confirm interface design before implementation.
- deployments has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 12.07, 12.08.

## Rules, state and acceptance

- Use the production graph interpreter with simulation handlers. Enforce isolation where activities dispatch, not solely in UI.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M12-F01 — Simulated message/payment/CRM writes never reach live providers and expected output is testable.
- [ ] M12-F02 — Regression suite catches route or attempted external effect changes between versions.
- [ ] M12-F03 — Required test failing blocks version publication, and passed tests from older revisions do not bypass gate.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 15](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 04 Workflow authoring, 06 Connector registry & SDK, 07 Connections & secrets, 09 Runtime & dispatch, 16 Testing & migration assistant.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
