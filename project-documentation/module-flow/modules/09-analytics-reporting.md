# 09. Analytics & reporting

**Planned release:** R2  |  **Module priority:** High  |  **Feature groups:** 13

Connect technical performance with business outcomes. Make the calculation behind each estimate visible to managers.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Manager, workspace admin, operator, finance analyst |
| Entry point | Workspace > Analytics / Workflow > Performance |
| Prerequisites | Usage ledger, run data, authorized business metrics |
| Lifecycle | Events → Aggregates → Dashboard → Report → Reviewed |
| Relevant sprint tasks | 5.5,5.6,6.5,6.9 |
| Current repository baseline | Basic run snapshots, no metering. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [02. Workflow execution engine](./02-workflow-execution-engine.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [08. Teams & workspaces](./08-teams-workspaces.md), [17. AI digital employees](./17-ai-digital-employees.md), [18. Agency & white-label management](./18-agency-white-label-management.md), [25. AI cost & model management](./25-ai-cost-model-management.md), [27. Industry automation solutions](./27-industry-automation-solutions.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

An authorized operator or manager opens Workspace > Analytics or the Performance tab of a workflow and selects an accountable workspace, department, period and metric definition. Recorded execution events, attributable usage charges and permitted business indicators are aggregated under consistent windows and currencies. The dashboard first shows coverage, freshness and missing data, then supports ROI and time-saved estimates, cost attribution, revenue signals and efficiency scores. Operators drill into bottlenecks and unusual failure patterns, while managers compare departments and forecast usage from eligible historical observations. Authorized managers build dashboards, ask scoped metric questions, and schedule redacted PDF summaries. Report insights hand off to workflow maintenance, budgeting or automation discovery with evidence rather than changing live workflows automatically.

```mermaid
flowchart TD
    A["Open Analytics or workflow Performance"] --> B["Choose department, period and metric definition"]
    B --> C{"Required events and cost coverage sufficient?"}
    C -->|Yes| D["Show ROI, time, cost and business indicators"]
    C -->|No| E["Show partial or unknown coverage and repair filters"]
    E --> B
    D --> F["Compare teams, inspect bottlenecks and forecast"]
    F --> G{"Manager configures report or alert?"}
    G -->|Yes| H["Save dashboard, schedule report or supported alert"]
    G -->|No| I["Review evidence and hand off to maintenance"]
    H --> I
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [09.01 ROI calculator](#feature-09-01) | Compare estimated labor value with the full cost of automation. | High | M09-F01 |
| [09.02 Time saved](#feature-09-02) | Break down avoided manual effort by employee, team and department. | High | M09-F01 |
| [09.03 Cost breakdown](#feature-09-03) | Attribute infrastructure, external API and model charges by workflow. | High | M09-F01 |
| [09.04 Revenue attribution](#feature-09-04) | Link leads, orders and revenue to runs using business identifiers. | High | M09-F01 |
| [09.05 Efficiency score](#feature-09-05) | Combine success, latency, cost and manual intervention measures. | High | M09-F01 |
| [09.06 Bottleneck detection](#feature-09-06) | Identify slow nodes and overdue approval queues. | High | M09-F02 |
| [09.07 Predictive alerts](#feature-09-07) | Detect unusual failures against a historical baseline. | Medium | M09-F02 |
| [09.08 Usage forecasts](#feature-09-08) | Project future execution volume and operating cost. | Medium | M09-F02 |
| [09.09 Department comparison](#feature-09-09) | Compare adoption and outcomes across business teams. | Medium | M09-F01 |
| [09.10 Dashboard builder](#feature-09-10) | Let managers choose measures, filters and reporting periods. | High | M09-F03 |
| [09.11 Scheduled PDF reports](#feature-09-11) | Deliver management summaries on a recurring schedule. | High | M09-F03 |
| [09.12 Ask about performance](#feature-09-12) | Answer questions in plain language and show the underlying metrics. | High | M09-F03 |
| [09.13 Business indicators](#feature-09-13) | Track conversion, response time and order completion. | High | M09-F01 |

## Individual feature flows

Each feature has a dedicated specification and decision flow. The identifiers preserve the product strategy inventory and connect to the grouped parent journeys above.

<a id="feature-09-01"></a>

### Feature 09.01 — ROI calculator

**Purpose.** Compare estimated labor value with the full cost of automation.

**Actor and entry.** Manager or finance analyst opens Analytics > ROI calculator and selects a workflow or group of workflows.

**Prerequisites.** Eligible execution volumes, a documented manual baseline, labor value assumptions and attributable automation cost observations exist.

**User and system flow**

1. Select workflow(s), reporting period and baseline method. The UI shows automated volume, successful outcomes, current included costs and data coverage.
2. Enter or adjust manual handling minutes, labor cost per hour and any setup/ongoing costs not already metered. The service validates units/currency, labels user-entered assumptions and prevents double counting.
3. Calculate estimated labor value minus full automation costs and ROI ratio where costs are nonzero. UI shows components, assumptions, denominators and data gaps rather than just a percentage.
4. Save or compare scenario and link to cost detail or discovery baseline. Persist the chosen methodology and assumption version for reproducible reports where supported.

```mermaid
flowchart TD
    A["Choose ROI scope and baseline"] --> B["Compute labor value and full costs"]
    B --> C{"Inputs valid and required cost data present?"}
    C -->|Yes| D["Display net value and ROI with assumptions"]
    C -->|No| E["Show missing baseline or partial cost data"]
    E --> F["Adjust assumptions and recalculate"]
```

**Edge cases and recovery**

- Automation cost is zero: display net estimated value but mark percentage ROI undefined instead of dividing by zero.
- Cost observation currency differs: require a documented rate/window or display separate totals with unavailable consolidated ROI.
- Manual baseline covers a different unit or period: flag mismatch, normalize where supported or prevent comparable estimate.

**Acceptance criteria.** For a known baseline of 100 tasks at 6 manual minutes and a stated hourly labor rate, the calculator shows 10 avoided hours, corresponding gross value and net value using declared costs, with reproducible assumptions.

**Related parent journey.** M09-F01. Priority High.

<a id="feature-09-02"></a>

### Feature 09.02 — Time saved

**Purpose.** Break down avoided manual effort by employee, team and department.

**Actor and entry.** Manager opens Analytics > Time saved and chooses employee, team, department or workflow breakdown.

**Prerequisites.** Successful automated units can be attributed to eligible entities and a manual effort baseline plus intervention method is configured.

**User and system flow**

1. Select period and grouping. The system retrieves successful attributable work units and baseline duration for each relevant operation.
2. Review the breakdown of gross avoided effort, manual intervention time and net estimate, with unit and baseline provenance. UI distinguishes actual recorded time from modeled estimates.
3. Adjust or challenge baseline assumptions and rerun the metric. The service keeps baseline version and attribution consistent across displayed individuals and team totals.
4. Drill down into eligible aggregates or share a permission-filtered summary. No prohibited person-level details are exposed when scope permits department-only views.

```mermaid
flowchart TD
    A["Open time-saved breakdown"] --> B["Join successful units with baseline and handoff time"]
    B --> C{"Attribution and baseline comparable?"}
    C -->|Yes| D["Show net avoided effort by authorized group"]
    C -->|No| E["Flag unknown or inconsistent portion"]
    E --> F["Review source and correct assumptions"]
```

**Edge cases and recovery**

- One automated result serves multiple departments: use a defined attribution or allocation rule and prevent counting the same unit twice in the overall total.
- Manual remediation takes longer than baseline: report negative or zero net savings under the documented method rather than clipping to a positive value.
- Baseline unavailable for a certain workflow: exclude its unknown estimate and show its volume as an uncovered portion.

**Acceptance criteria.** For attributable activity, the summary and drilldown reconcile to the same defined total, and manual intervention time and missing baseline coverage are evident.

**Related parent journey.** M09-F01. Priority High.

<a id="feature-09-03"></a>

### Feature 09.03 — Cost breakdown

**Purpose.** Attribute infrastructure, external API and model charges by workflow.

**Actor and entry.** Finance analyst opens Analytics > Costs and selects a workflow, run or department.

**Prerequisites.** Usage ledger and available infrastructure, provider API and model charge records can be attributed using stable run/workflow identifiers.

**User and system flow**

1. Select period, entities and currency. The service gathers attributable usage observations and rate/cost categories while applying scope and time boundaries.
2. Open category breakdown for infrastructure, external API, model and other recorded costs. The interface distinguishes metered actuals, estimates and charges with unknown unit prices.
3. Choose a workflow or run drilldown. The system displays permitted usage line references and the applied rate version or allocation model.
4. Review totals and export an approved scoped summary. Reconcile categories and report incomplete records or currencies separately.

```mermaid
flowchart TD
    A["Choose cost report scope"] --> B["Join usage, activity and pricing records"]
    B --> C{"Charges and allocations sufficiently resolved?"}
    C -->|Yes| D["Show workflow cost categories and underlying references"]
    C -->|No| E["Display partial total and unknown components"]
    E --> F["Resolve rate or attribution and refresh"]
```

**Edge cases and recovery**

- Late provider invoice arrives after aggregation: display provisional totals and recompute the affected period with an auditable adjustment.
- Same external charge appears in two ledger sources: reconcile unique charge references and prevent duplicate counting.
- Private provider pricing is unavailable: show recorded usage and unpriced units as unknown external expense rather than zero.

**Acceptance criteria.** For a known workflow with model calls and provider/API usage, category totals reconcile to displayed underlying observations and an unpriced charge remains a flagged gap.

**Related parent journey.** M09-F01. Priority High.

<a id="feature-09-04"></a>

### Feature 09.04 — Revenue attribution

**Purpose.** Link leads, orders and revenue to runs using business identifiers.

**Actor and entry.** Business analyst opens Analytics > Revenue attribution and creates or reviews a mapping between runs and business outcomes.

**Prerequisites.** Permitted business event records have stable identifiers such as lead/order IDs, and the workspace defines revenue attribution and currency rules.

**User and system flow**

1. Choose qualifying outcome and attribution window and select the workflow identifier fields. The UI tests mapping on authorized sample records and identifies missing or ambiguous keys.
2. Save the mapping once validated. The service joins eligible run events to business outcomes using declared identifiers and chronology, with an explicit deduplication method.
3. View attributed lead/order/revenue totals and open permitted evidence links. The interface displays unmatched records and distinguishes observed association from causal contribution.
4. Correct mapping, attribution window or allocation assumptions through review and recompute affected aggregates. Keep the previous method/version for comparison.

```mermaid
flowchart TD
    A["Select revenue/event mapping"] --> B["Match stable business IDs and dates"]
    B --> C{"Unique or policy-resolved outcome match?"}
    C -->|Yes| D["Attribute outcome using declared method"]
    C -->|No| E["Mark ambiguous or unmatched record"]
    E --> F["Correct mapping and re-evaluate"]
```

**Edge cases and recovery**

- Repeated runs for the same order: count the unique business outcome once or use a documented allocation rule, preserving run evidence.
- Refunds or adjusted orders arrive late: reconcile negative or revised values within the displayed reporting methodology.
- Run ID or business event key missing: leave unmatched and disclose the attribution coverage rather than guessing association.

**Acceptance criteria.** A matching unique order contributes revenue once to the configured report, an unmatched lead remains explicitly unmatched, and results can be traced to allowed evidence.

**Related parent journey.** M09-F01. Priority High.

<a id="feature-09-05"></a>

### Feature 09.05 — Efficiency score

**Purpose.** Combine success, latency, cost and manual intervention measures.

**Actor and entry.** Manager opens Analytics > Efficiency and selects a workflow or department to compare against defined goals.

**Prerequisites.** A documented scoring model defines success, latency, cost and manual intervention inputs, weights and normalization.

**User and system flow**

1. Select reporting period and scoring configuration. The UI previews the metric definitions, direction of desirable outcomes and current sample coverage.
2. Calculate the score from comparable component measurements. The service applies published normalization and weights and labels any missing component or non-comparable period.
3. Inspect the score breakdown and drill into the component responsible for a poor or changing result. The UI links to permitted metric summaries and workflow observation lists.
4. Compare with previous period or target, and choose review or maintenance action. Save any approved change to scoring method as a distinct version.

```mermaid
flowchart TD
    A["Choose efficiency model and period"] --> B["Calculate normalized metric components"]
    B --> C{"Required measures comparable and sufficient?"}
    C -->|Yes| D["Display composite and component contributions"]
    C -->|No| E["Show incomplete score with coverage reason"]
    E --> F["Collect data or choose valid model/window"]
```

**Edge cases and recovery**

- One component is missing: suppress or qualify the composite according to the declared method, without arbitrarily reallocating weights.
- Changing weights creates a higher apparent score: show the method change and avoid equating scores calculated under different methods.
- Outlier latency distorts average: use only the documented aggregation and identify outliers or confidence limitation without silently changing method.

**Acceptance criteria.** Given known component measurements and weights, the displayed score matches the documented formula and links each contributing value to scoped evidence.

**Related parent journey.** M09-F01. Priority High.

<a id="feature-09-06"></a>

### Feature 09.06 — Bottleneck detection

**Purpose.** Identify slow nodes and overdue approval queues.

**Actor and entry.** Operator opens Analytics > Bottlenecks or Workflow > Performance and selects an execution stage.

**Prerequisites.** Trace/activity timestamps, queue and approval events, and representative run counts exist for the selected workflow version.

**User and system flow**

1. Choose workflow, version and window. The service groups duration and wait observations by node or approval stage and displays sample sizes.
2. Sort by duration, queued time or overdue count. The interface highlights relevant p95/median measures and distinguishes execution time from approval waiting.
3. Open a slow node or overdue approval stage to inspect permitted traces, queue age and error context. The system links to corresponding run or approval objects without exposing hidden payloads.
4. Assign a maintenance task or contact the eligible approval owner if permitted. Record the bottleneck evidence and return to review after changes.

```mermaid
flowchart TD
    A["Open bottleneck analysis"] --> B["Group step, queue and approval timestamps"]
    B --> C{"Observed threshold or delay pattern exceeded?"}
    C -->|Yes| D["Show ranked bottleneck and evidence links"]
    C -->|No| E["Show no confirmed bottleneck or insufficient data"]
    E --> F["Adjust period or instrument missing events"]
```

**Edge cases and recovery**

- Timestamp missing for a step or unfinished run: mark duration unknown or use elapsed wait separately, never report misleading completed latency.
- Different graph versions modify step identity: compare like-for-like or group them separately rather than merging unrelated nodes.
- One extremely long or timed-out run: show its distribution impact and evidence instead of declaring systematic failure without adequate sample size.

**Acceptance criteria.** An eligible workflow with a known long approval wait displays it separately from node execution latency and lets the operator inspect the source record.

**Related parent journey.** M09-F02. Priority High.

<a id="feature-09-07"></a>

### Feature 09.07 — Predictive alerts

**Purpose.** Detect unusual failures against a historical baseline.

**Actor and entry.** Operator or workspace admin opens Analytics > Alerts and configures a workflow failure anomaly rule.

**Prerequisites.** Eligible historical observations, minimum sample size, current window, supported alert destination and recipient permission exist.

**User and system flow**

1. Choose workflow, failure measure, historical baseline window, recent window and alert sensitivity. The system previews baseline failure rate, sample count and threshold behavior.
2. Save the rule after confirming eligible destinations and ownership. The scheduler runs comparisons using pinned metric definitions and excludes unsupported sample windows.
3. When the recent rate exceeds the defined anomaly threshold, the system creates a deduplicated alert with evidence and baseline. Otherwise it records a no-alert result with freshness metadata.
4. Operator opens alert, reviews run examples and acknowledges, snoozes or creates maintenance action as permitted. Alert history records status and subsequent recovery.

```mermaid
flowchart TD
    A["Configure failure anomaly rule"] --> B["Compare recent failures to historical baseline"]
    B --> C{"Enough data and anomaly breaches rule?"}
    C -->|Yes| D["Send deduplicated actionable alert"]
    C -->|No| E["Record normal or insufficient-data status"]
    E --> F["Review rule settings on next check"]
```

**Edge cases and recovery**

- Baseline sample too small or affected by data outage: suppress predictive alarm and identify insufficient coverage.
- Retry sends the same alert occurrence twice: deduplicate occurrence ID and preserve the prior acknowledgement status.
- Recipient loses permissions: revalidate destination membership before dispatch and suppress unauthorized alert details.

**Acceptance criteria.** A configured rule with controlled baseline and recent failure observations creates one alert only when threshold and data-sufficiency criteria are met.

**Related parent journey.** M09-F02. Priority Medium.

<a id="feature-09-08"></a>

### Feature 09.08 — Usage forecasts

**Purpose.** Project future execution volume and operating cost.

**Actor and entry.** Finance or operations manager opens Analytics > Usage forecasts and selects a workflow/department and future period.

**Prerequisites.** Comparable historical usage events and known pricing metrics exist, and the forecast method can expose assumptions and uncertainty.

**User and system flow**

1. Select forecast scope, prediction horizon, historical window and usage category. The service validates consistent sampling intervals and returns history coverage.
2. Run forecast. The system uses a documented supported method to project execution volume and operating cost, exposing scenario assumptions, limits and uncertainty range where applicable.
3. Review trend, baseline and estimated cost components and adjust assumptions such as anticipated volume growth. The UI differentiates projection from already incurred spend.
4. Save or export the forecast for budgeting and schedule review against actual usage. The system retains a versioned snapshot for later comparison.

```mermaid
flowchart TD
    A["Choose history and forecast horizon"] --> B["Project utilization and priced components"]
    B --> C{"History and required price data sufficient?"}
    C -->|Yes| D["Show forecast with ranges and basis"]
    C -->|No| E["Show incomplete projection and coverage gaps"]
    E --> F["Change horizon or add assumptions"]
```

**Edge cases and recovery**

- Irregular history from a recently launched workflow: mark low confidence and avoid asserting unsupported trends.
- Known planned volume jump: allow an explicit scenario override rather than treating the historical model as certain.
- Unknown provider price: show quantity forecast independently and label partial/unknown spend forecast.

**Acceptance criteria.** The forecast exposes historical input, future horizon, method and pricing limitations, and changing the declared volume scenario updates projected costs consistently.

**Related parent journey.** M09-F02. Priority Medium.

<a id="feature-09-09"></a>

### Feature 09.09 — Department comparison

**Purpose.** Compare adoption and outcomes across business teams.

**Actor and entry.** Manager opens Analytics > Department comparison and selects a group of authorized departments.

**Prerequisites.** Departments have compatible metric definitions, attribution rules, reporting period and permission to view each aggregate.

**User and system flow**

1. Choose departments, measures and a common time window. The UI shows included measures such as adoption, success, time saved and cost with unit definitions.
2. Retrieve and compare aggregates using consistent denominators and periods. The service flags non-comparable data, unassigned work and data sample sizes.
3. Switch between absolute totals and normalized metrics such as per eligible workflow or member where permitted. Each chart labels denominator and scope.
4. Open a permitted department detail or export comparison. Keep restricted individual records and other clients' observations excluded.

```mermaid
flowchart TD
    A["Select departments and comparison measures"] --> B["Aggregate with common definitions and units"]
    B --> C{"All requested aggregates authorized and comparable?"}
    C -->|Yes| D["Display comparison with counts and denominators"]
    C -->|No| E["Identify unrelated or restricted aggregate"]
    E --> F["Adjust metric or requested departments"]
```

**Edge cases and recovery**

- Department has substantially fewer eligible runs: show sample size and distinguish normalized from absolute results.
- Department classification changed mid-period: report using defined historical attribution and disclose classification changes.
- No permission for a selected department: remove it from eligible results without revealing name/details and return a scoped explanation.

**Acceptance criteria.** For two authorized departments with known data, totals and normalized measures use the same definition, while a restricted department's records never enter the response or report.

**Related parent journey.** M09-F01. Priority Medium.

<a id="feature-09-10"></a>

### Feature 09.10 — Dashboard builder

**Purpose.** Let managers choose measures, filters and reporting periods.

**Actor and entry.** Manager opens Analytics > Dashboards > New dashboard or edits a permitted saved dashboard.

**Prerequisites.** Actor can create or update dashboards and the metric registry defines supported measures, dimensions and filters.

**User and system flow**

1. Select New dashboard, choose title and audience. The service creates an editable scoped definition with an owner.
2. Add individual widgets, then choose approved measures, chart types, groupings and periods. Preview queries validate each metric and show current data coverage.
3. Arrange widgets and configure global or per-widget filters. The UI saves draft configuration and identifies widgets invalid under a changed scope or definition.
4. Save and share with authorized members or reopen later. The service stores versioned configuration and evaluates data permissions at view time, rather than embedding other users' raw results.

```mermaid
flowchart TD
    A["Create dashboard and select audience"] --> B["Configure and preview metric widgets"]
    B --> C{"Widgets valid under current scope?"}
    C -->|Yes| D["Save dashboard definition and render authorized data"]
    C -->|No| E["Show unsupported metric or filter"]
    E --> F["Correct widget or remove it"]
```

**Edge cases and recovery**

- Metric removed or renamed after dashboard save: mark just the affected widget unavailable and provide an edit or replacement path.
- Audience has less data access than author: evaluate widgets with viewer permission and show restricted placeholders or scoped aggregates.
- Two managers edit the same widget layout: detect definition revision conflict rather than silently discarding another edit.

**Acceptance criteria.** Saving a dashboard preserves chosen measure, filter and layout, and reopening as an eligible viewer applies that viewer's reporting scopes.

**Related parent journey.** M09-F03. Priority High.

<a id="feature-09-11"></a>

### Feature 09.11 — Scheduled PDF reports

**Purpose.** Deliver management summaries on a recurring schedule.

**Actor and entry.** Manager opens Analytics > Reports > Schedule PDF, or converts an approved dashboard to a recurring management report.

**Prerequisites.** Report definition, schedule timezone, generation capability, allowed delivery destination and eligible recipients are available.

**User and system flow**

1. Select report/dashboard, measures, duration window and report audience. The UI previews generated report sections and coverage notes using permitted sample observations.
2. Configure recurrence and timezone, recipient list and delivery destination. The system validates supported recurrence and rechecks each recipient under report sharing policy.
3. Confirm schedule. The scheduler creates a versioned recurring configuration, generates a PDF snapshot for each eligible occurrence, and sends it through the approved destination with delivery state.
4. Open Report history to review delivery, regenerate an authorized occurrence or cancel future schedules. History preserves report period and configuration version.

```mermaid
flowchart TD
    A["Choose report and recurring schedule"] --> B["Preview and validate recipient scope"]
    B --> C{"Schedule, renderer and audience allowed?"}
    C -->|Yes| D["Generate scoped PDFs and record delivery"]
    C -->|No| E["Keep schedule inactive with error details"]
    E --> F["Correct schedule, recipients or report"]
```

**Edge cases and recovery**

- Recipient loses permission after scheduling: exclude or suspend their delivery at generation/dispatch and record the reason.
- Daylight-saving timezone transition: follow the explicitly defined recurrence resolution and deduplicate occurrence identity across retries.
- PDF generation or destination fails: retry boundedly, report failed status and keep a recoverable occurrence without sending duplicate copies.

**Acceptance criteria.** A scheduled occurrence generates one accessible PDF covering the selected window/audience, records delivery status and refuses unauthorized recipients.

**Related parent journey.** M09-F03. Priority High.

<a id="feature-09-12"></a>

### Feature 09.12 — Ask about performance

**Purpose.** Answer questions in plain language and show the underlying metrics.

**Actor and entry.** Manager opens Analytics > Ask about performance and types a plain-language question about eligible workflow or department metrics.

**Prerequisites.** The actor has analytics query scope, supported metric catalog is available and configured AI or deterministic query capability can process permitted requests.

**User and system flow**

1. Enter a question such as which workflow had the highest failure rate last month. The interface previews interpreted measure, period, entity scope and any ambiguous terms.
2. Review or clarify the proposed metric query before execution when interpretation is uncertain. The system restricts the query to approved metric definitions and permissions.
3. Submit the confirmed question. The service computes actual scoped metrics, then optionally generates a short explanation grounded only in those observations.
4. Review answer with chart/table, data timestamp, denominators and links to underlying permitted metric views. Modify the question or inspect details rather than accepting an unsupported claim.

```mermaid
flowchart TD
    A["Enter analytics question"] --> B["Interpret scope, period and metric query"]
    B --> C{"Question supported and authorized?"}
    C -->|Yes| D["Compute metric and answer with evidence"]
    C -->|No| E["Ask clarification or deny unsupported scope"]
    E --> F["Revise question and retry"]
```

**Edge cases and recovery**

- Prompt asks for a restricted department or leaked raw payloads: reject restricted scope and offer only permitted aggregate alternatives.
- Question is ambiguous about failure rate versus count: show both interpretations or request clarification before computing.
- No eligible metric observations: report unavailable data and avoid generating invented numerical answer.

**Acceptance criteria.** A supported question returns numbers matching its referenced authorized metric table and displays period and underlying measure, while restricted questions do not leak records.

**Related parent journey.** M09-F03. Priority High.

<a id="feature-09-13"></a>

### Feature 09.13 — Business indicators

**Purpose.** Track conversion, response time and order completion.

**Actor and entry.** Business manager opens Analytics > Business indicators and selects a defined conversion, response-time or completion indicator.

**Prerequisites.** Approved metric mapping associates eligible business outcomes with events, a denominator, time window and attributable workflows.

**User and system flow**

1. Configure or select an indicator definition, including qualifying events, conversion/completion denominator and latency start/end timestamps as applicable. The UI validates mapped business fields.
2. Choose period and target. The service calculates each measure from eligible, deduplicated business events and retains explicit unknown or pending outcomes.
3. Review indicator trend and definitions, sample size and data freshness. Open permitted evidence drilldown showing matched business outcomes and exceptions.
4. Export or compare target and actual using the same definition, or submit a reviewed mapping correction. Version changes remain identifiable in later comparisons.

```mermaid
flowchart TD
    A["Choose business indicator and definition"] --> B["Compute measures from matched event records"]
    B --> C{"Required denominator and timestamps valid?"}
    C -->|Yes| D["Show measured KPI with target and evidence"]
    C -->|No| E["Mark incomplete or undefined indicator"]
    E --> F["Repair event mapping or select valid period"]
```

**Edge cases and recovery**

- Denominator is zero: mark conversion/completion rate undefined instead of displaying zero or perfect performance.
- Response-time end event missing: report pending/incomplete response separately rather than counting it as an instant completion.
- Duplicate completed order or lead conversion: deduplicate using declared business key and expose attribution coverage.

**Acceptance criteria.** A known set of lead events and completed outcomes yields the expected conversion rate, with duplicate events counted once and missing cases disclosed.

**Related parent journey.** M09-F01. Priority High.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M09-F01 — Measure usage, savings and outcomes

![Functional flow diagram and primary screen wireframe for Measure usage, savings and outcomes](../assets/m09-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Overview | Select range and department. | Aggregate authorized logical runs, attempts, tokens, cost and unknown pricing. |
| 2. Metric detail | Drill into cost or performance and business outcome. | Link to source records and definition; show attribution basis. |
| 3. ROI calculator | Enter measured manual duration, frequency, coverage and cost. | Compute savings and net ROI, disclose formula and exclusions. |
| 4. Overview | Compare periods or departments and save view. | Persist scoped filters and label non-comparable data. |

### Error and alternate path

- **Condition:** Late events or missing baseline/price.
- **Recovery:** Explain incomplete or estimated metric and reconcile without duplicates.

**Acceptance check.** Manager traces hours saved and cost totals to inputs and usage ledger.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |
| GET /v1/workspaces/{workspace_id}/daily-metrics | List daily metrics |
| GET /v1/workspaces/{workspace_id}/dashboards | List dashboards |
| POST /v1/workspaces/{workspace_id}/dashboards | Create dashboard |
| PATCH /v1/workspaces/{workspace_id}/dashboards/{id} | Update dashboard |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |

**Related target entities:** usage_ledger, daily_metrics, dashboards, runs.

**Interface details still to define.**

- daily_metrics is the available aggregate domain; cost reconciliation and sparse-data rules need specification.
- Custom metric and attribution formula configuration is a proposed dashboard extension.
- daily_metrics supports aggregates; evidence-backed business KPI schema requires detailed formulas.

**Feature groups covered** — 09.01, 09.02, 09.03, 09.04, 09.05, 09.09, 09.13.

## Flow M09-F02 — Identify bottlenecks and forecast

![Functional flow diagram and primary screen wireframe for Identify bottlenecks and forecast](../assets/m09-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Performance | Rank workflows by failure or delay. | Aggregate run/step distributions by version and period. |
| 2. Forecast | Choose time range and inspect usage projection. | Estimate from observed history, label confidence and sparse data. |
| 3. Alerts | Set threshold and authorized recipient. | Validate policy and persist alert configuration. |
| 4. Performance | Open linked slow run or optimization suggestion. | Record alert and route to operator or AI without changing live workflow. |

### Error and alternate path

- **Condition:** Insufficient history or threshold due to incomplete evidence.
- **Recovery:** Mark unavailable or uncertain forecast and offer manual review.

**Acceptance check.** Operator can trace alert to metric and affected node history.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |
| GET /v1/workspaces/{workspace_id}/run-steps | List run steps |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |
| GET /v1/workspaces/{workspace_id}/daily-metrics | List daily metrics |
| GET /v1/workspaces/{workspace_id}/incidents | List incidents |
| POST /v1/workspaces/{workspace_id}/incidents | Create incident |
| PATCH /v1/workspaces/{workspace_id}/incidents/{id} | Update incident |

**Related target entities:** runs, run_steps, usage_ledger, daily_metrics, incidents.

**Interface details still to define.**

- daily_metrics is the available aggregate domain; cost reconciliation and sparse-data rules need specification.

**Feature groups covered** — 09.06, 09.07, 09.08.

## Flow M09-F03 — Build dashboards and reports

![Functional flow diagram and primary screen wireframe for Build dashboards and reports](../assets/m09-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Dashboard builder | Add widgets and filters. | Validate allowed dimensions, store scoped config. |
| 2. Ask analytics | Ask about performance and inspect evidence. | Generate bounded query to permitted metrics, show computation/source. |
| 3. Report schedule | Preview PDF, select recipient and local time. | Render scoped snapshot and validate delivery permission/timezone. |
| 4. Report schedule | Activate recurrence and inspect delivery. | Generate at scheduled occurrence and recheck authorization before delivery, log outcome. |

### Error and alternate path

- **Condition:** Recipient revoked or no data available.
- **Recovery:** Skip revoked recipient and render explicit no-data state.

**Acceptance check.** Scheduled report uses saved filter and stops delivery after revoked access.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/dashboards | List dashboards |
| POST /v1/workspaces/{workspace_id}/dashboards | Create dashboard |
| PATCH /v1/workspaces/{workspace_id}/dashboards/{id} | Update dashboard |
| GET /v1/workspaces/{workspace_id}/daily-metrics | List daily metrics |
| GET /v1/workspaces/{workspace_id}/audit-log | List audit log |

**Related target entities:** dashboards, daily_metrics, audit_log.

**Interface details still to define.**

- Custom metric and attribution formula configuration is a proposed dashboard extension.
- daily_metrics supports aggregates; evidence-backed business KPI schema requires detailed formulas.
- daily_metrics is the available aggregate domain; cost reconciliation and sparse-data rules need specification.

**Feature groups covered** — 09.10, 09.11, 09.12.

## Rules, state and acceptance

- Deduplicate logical usage events. Explain estimates, currency, dates, ROI attribution and unknown inputs. Retry attempts may incur real extra costs.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M09-F01 — Manager traces hours saved and cost totals to inputs and usage ledger.
- [ ] M09-F02 — Operator can trace alert to metric and affected node history.
- [ ] M09-F03 — Scheduled report uses saved filter and stops delivery after revoked access.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 12](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 03 Projects & governance, 09 Runtime & dispatch, 10 Steps, retries & incidents, 17 Subscriptions & invoices, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
