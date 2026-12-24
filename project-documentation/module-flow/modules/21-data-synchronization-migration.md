# 21. Data synchronization & migration

**Planned release:** R2  |  **Module priority:** High  |  **Feature groups:** 8

Move business records between applications or keep two systems synchronized. Module 24 handles workflow definitions and platform migration separately.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Data integration builder, data owner, operator |
| Entry point | Workspace > Data Sync > New sync job |
| Prerequisites | Authorized source/destination connections, data owner, schema and stable record keys |
| Lifecycle | Draft → Mapped → Preview → Tested → Running → Verified/Partial/Failed |
| Relevant sprint tasks | 5.4 prototype; R2 sync |
| Current repository baseline | No data sync UI or jobs in starter. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [02. Workflow execution engine](./02-workflow-execution-engine.md), [04. Integration management](./04-integration-management.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [06. Credentials & security](./06-credentials-security.md), [09. Analytics & reporting](./09-analytics-reporting.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md), [16. Document intelligence & automation](./16-document-intelligence-automation.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

The module flow begins from its product navigation entry point. The primary feature groups below define independent entry points and handoffs; the individual feature flows then expand each named operation.

```mermaid
flowchart TD
    A["Open Data Sync"] --> B["Create job and choose source/target"]
    B --> C["Authorize both connections"]
    C --> D{"Schemas and key valid?"}
    D -->|Yes| E["Map, quality-check and preview"]
    E --> F["Test and activate planned sync"]
    F --> G["Inspect checkpoints and verify reconciliation"]
    D -->|No| H["Correct connection or mapping and preview again"]
    H --> C
```

### Module navigation and feature handoffs

- **M21-F01.** Connection wizard, Sync direction, Mapping, Data quality.
- **M21-F02.** Migration preview, Incremental processing.
- **M21-F03.** Recovery, Verification reports.

A feature can be opened independently from its relevant screen when its prerequisites are met. System transitions, access checks and failure paths follow the parent lifecycle rather than creating a separate execution engine.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [21.01 Connection wizard](#feature-21-01) | Connect source and destination databases, CRMs, Excel files or Google Sheets. Select historical records and entities. | High | M21-F01 |
| [21.02 Sync direction](#feature-21-02) | Choose one-way or two-way synchronization, real-time updates or scheduled batches. Set ownership rules for each field. | High | M21-F01 |
| [21.03 Mapping](#feature-21-03) | Map fields visually, review AI suggestions and define conversions for dates, phone numbers, amounts and custom values. | High | M21-F01 |
| [21.04 Data quality](#feature-21-04) | Normalize, clean and validate incoming records. Identify duplicates and resolve conflicts using explicit precedence rules. | High | M21-F01 |
| [21.05 Migration preview](#feature-21-05) | Preview the resulting records and run a small sample. Report unsupported types, missing fields and potential overwrites. | High | M21-F02 |
| [21.06 Incremental processing](#feature-21-06) | Track cursors or change markers. Prevent a two-way sync from repeatedly writing the same change back to its source. | High | M21-F02 |
| [21.07 Recovery](#feature-21-07) | Isolate failed records, resume from checkpoints, keep a history of changes and reverse eligible writes from saved values. | High | M21-F03 |
| [21.08 Verification reports](#feature-21-08) | Reconcile record totals, key fields and unmatched rows. Export unresolved differences for a data owner to sign off. | Medium | M21-F03 |

## Individual feature flows

The following feature specifications expand the parent journeys into the user-facing interaction and corresponding backend behavior. Each flow is a proposed implementation contract for the named source feature.

<a id="feature-21-01"></a>

### Feature 21.01 — Connection wizard

**Purpose and result.** Connect source and destination databases, CRMs, Excel files or Google Sheets. Select historical records and entities.

**Actor.** Data integration builder.

**Entry screen.** Data Sync > New job > Connections.

**Prerequisites.** Source and destination accounts, read/write grants and selected entity scope.

**Priority and parent journey.** High · M21-F01.

**User-side journey and system behavior**

1. **Open New sync and select source connector/entity.** Display permitted resources and test source connection with read-only discovery.
2. **Select destination connection and entity.** Return target schema, supported methods and write permission status.
3. **Confirm selected history range, tables and stable key.** Create draft sync job with pinned connection references and resource IDs.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open New sync and select source connector/entity"] --> B["Select destination connection and entity"]
    B --> C{"Both connections and schemas available?"}
    C -->|Yes| D["Continue to direction and mapping"]
    C -->|No| E["Reconnect account or select supported entity"]
    E --> B
```

**Edge cases and recovery**

- **Expired OAuth.** Show account status and reauthorize the affected connection without losing the selected source entity.
- **Source and destination resolve to same unsafe record set.** Block configuration, identify target conflict and require explicit safe direction/key.

**Acceptance criteria.** Authorized source and target schemas appear in draft, while revoked target access blocks save.

<a id="feature-21-02"></a>

### Feature 21.02 — Sync direction

**Purpose and result.** Choose one-way or two-way synchronization, real-time updates or scheduled batches. Set ownership rules for each field.

**Actor.** Sync builder and data owner.

**Entry screen.** Job editor > Direction.

**Prerequisites.** Authorized endpoints and record key candidates.

**Priority and parent journey.** High · M21-F01.

**User-side journey and system behavior**

1. **Choose one-way, two-way or one-time migration.** Reveal directional arrows, required source/target write grants and mode-specific options.
2. **Set stable match key, precedence and conflict policy.** Validate uniqueness and prevent accidental echo loop, store versioned direction rules.
3. **Review impacted fields and schedule intent.** Show permitted writes and conflicts in preview; keep job inactive.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose one-way, two-way or one-time migration"] --> B["Set stable match key, precedence and conflict policy"]
    B --> C{"Direction and conflict rules valid?"}
    C -->|Yes| D["Save plan and open mapping"]
    C -->|No| E["Resolve missing keys or unsafe direction"]
    E --> B
```

**Edge cases and recovery**

- **Two-way mode has no conflict policy.** Block save and show precedence choices; do not schedule bidirectional writes.
- **One-way target becomes read-only.** Disable activation and show required target grant.

**Acceptance criteria.** Two-way sync cannot activate until matching keys and echo-prevention policy are configured.

<a id="feature-21-03"></a>

### Feature 21.03 — Mapping

**Purpose and result.** Map fields visually, review AI suggestions and define conversions for dates, phone numbers, amounts and custom values.

**Actor.** Sync builder.

**Entry screen.** Job editor > Field mapping.

**Prerequisites.** Source and destination schemas loaded.

**Priority and parent journey.** High · M21-F01.

**User-side journey and system behavior**

1. **Inspect source and destination fields and choose matching key.** Show types, required indicators and existing mappings, including exact registry versions.
2. **Select manual or AI-suggested mapping and add transformations.** Check data type compatibility, identify uncertain AI matches and preview converted values.
3. **Accept mappings and validate sample row.** Save map revision only for explicit selected fields and route incomplete fields to correction.

**Feature decision flow**

```mermaid
flowchart TD
    A["Inspect source and destination fields and choose matching key"] --> B["Select manual or AI-suggested mapping and add transformations"]
    B --> C{"All required target fields mapped correctly?"}
    C -->|Yes| D["Save mapping revision"]
    C -->|No| E["Highlight incompatible or missing fields"]
    E --> B
```

**Edge cases and recovery**

- **Numeric source mapped to date.** Flag incompatible transformation and offer typed conversion rather than silently coercing.
- **Source field removed after schema change.** Mark stale reference, keep previous map for comparison and require remap/retest.

**Acceptance criteria.** Sample record transforms into expected target schema and uncertain suggestion is never silently accepted.

<a id="feature-21-04"></a>

### Feature 21.04 — Data quality

**Purpose and result.** Normalize, clean and validate incoming records. Identify duplicates and resolve conflicts using explicit precedence rules.

**Actor.** Data owner and sync builder.

**Entry screen.** Job editor > Quality rules.

**Prerequisites.** Mapped fields and sample records.

**Priority and parent journey.** High · M21-F01.

**User-side journey and system behavior**

1. **Define normalization, required fields and duplicate keys.** Present rule editor with supported transformations and expected rejection conditions.
2. **Preview records with rules applied.** Classify valid, invalid and duplicates, retaining row ID and reasons.
3. **Confirm invalid-record policy and save rules.** Store quality policy revision so run can quarantine rows or stop at threshold.

**Feature decision flow**

```mermaid
flowchart TD
    A["Define normalization, required fields and duplicate keys"] --> B["Preview records with rules applied"]
    B --> C{"Quality rules produce acceptable sample?"}
    C -->|Yes| D["Apply rules in preview"]
    C -->|No| E["Correct rule or invalid inputs"]
    E --> B
```

**Edge cases and recovery**

- **Two records normalize to same identity.** Show duplicate group; use explicit winner/merge policy or quarantine both.
- **Malformed date or required cell.** Mark row and field; keep other records eligible only under selected policy.

**Acceptance criteria.** Bad sample records are rejected with row-specific reason and valid sample output is reproducible.

<a id="feature-21-05"></a>

### Feature 21.05 — Migration preview

**Purpose and result.** Preview the resulting records and run a small sample. Report unsupported types, missing fields and potential overwrites.

**Actor.** Sync builder and reviewer.

**Entry screen.** Job editor > Migration preview.

**Prerequisites.** Validated mapping and quality rules.

**Priority and parent journey.** High · M21-F02.

**User-side journey and system behavior**

1. **Choose representative sample and click Preview.** Read permitted source and target without writes; calculate proposed create/update/unchanged/conflict totals.
2. **Inspect before/after values by row.** Show transformations, target key matches and affected columns; redact restricted values.
3. **Confirm sample and request test where required.** Attach dry-run evidence to job revision and prevent activation if required criteria fail.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose representative sample and click Preview"] --> B["Inspect before/after values by row"]
    B --> C{"Proposed changes approved and valid?"}
    C -->|Yes| D["Proceed to tested activation"]
    C -->|No| E["Revise mapping or resolve conflicts"]
    E --> B
```

**Edge cases and recovery**

- **Destination changed after preview.** Mark preview stale and recompute diff using current target data before approval.
- **Sample omits a required branch.** Display untested scenario and require representative sample where release policy demands.

**Acceptance criteria.** Preview issues zero production mutations and accurately identifies rows to create/update or quarantine.

<a id="feature-21-06"></a>

### Feature 21.06 — Incremental processing

**Purpose and result.** Track cursors or change markers. Prevent a two-way sync from repeatedly writing the same change back to its source.

**Actor.** Sync operator.

**Entry screen.** Job detail > Incremental runs.

**Prerequisites.** Approved job, stable source identity and change marker.

**Priority and parent journey.** High · M21-F02.

**User-side journey and system behavior**

1. **Configure cursor strategy and permitted batch size.** Validate change marker semantics, order and checkpoint policy.
2. **Start eligible incremental run.** Read only records after cursor, assign stable operation identities and process batches.
3. **Inspect progress after checkpoint.** Show processed successes, skipped echoes, quarantined rows and next cursor; commit checkpoint only after durable outcomes.

**Feature decision flow**

```mermaid
flowchart TD
    A["Configure cursor strategy and permitted batch size"] --> B["Start eligible incremental run"]
    B --> C{"Batch committed safely?"}
    C -->|Yes| D["Advance cursor and schedule next batch"]
    C -->|No| E["Retain cursor and reconcile failed effects"]
    E --> B
```

**Edge cases and recovery**

- **Same updated record appears twice.** Suppress duplicate logical target write using source key/revision.
- **Worker interrupted after write.** Reconcile target receipt and restart from persisted cursor without replaying confirmed effect.

**Acceptance criteria.** Restarted incremental run advances cursor only after committed batch and performs one logical write per changed key.

<a id="feature-21-07"></a>

### Feature 21.07 — Recovery

**Purpose and result.** Isolate failed records, resume from checkpoints, keep a history of changes and reverse eligible writes from saved values.

**Actor.** Sync operator and data owner.

**Entry screen.** Sync run > Failed items.

**Prerequisites.** Failed row with stored mapping revision and intended action.

**Priority and parent journey.** High · M21-F03.

**User-side journey and system behavior**

1. **Open failed item and inspect exception.** Show source/target keys, validation error, previous attempts and checkpoint.
2. **Correct record or mapping and preview repair.** Validate correction against schema; create compatible revision or explicit data-owner decision.
3. **Retry selected eligible item.** Reconcile target result using logical operation identity, append new attempt and update run summary.
4. **Open Reverse eligible write and review the saved before/after values.** Verify that the target still matches the confirmed previous write, the operation is reversible and the owner has the required write grant. Submit a separate approved compensation keyed to the original effect, append reversal evidence, or mark conflict without overwriting an externally changed record.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open failed item and inspect stored outcome"] --> B["Choose retry correction or eligible reversal"]
    B --> C{"Receipt, current value and grant reconciled?"}
    C -->|Yes| D["Retry failed row or compensate confirmed write"]
    D --> E["Append attempt or reversal evidence"]
    C -->|No| F["Hold quarantined conflict for data owner"]
    F --> B
```

**Edge cases and recovery**

- **Unknown provider write outcome.** Query stable destination key/receipt before offering retry; if unknown block repeated write.
- **Target changed externally during recovery.** Show conflict against expected value and require approved conflict policy or owner review.

**Acceptance criteria.** Only failed and eligible rows are retried; previously successful rows stay untouched. An explicitly approved eligible reversal restores saved values once, while intervening target modifications block compensation and remain visible as conflicts.

<a id="feature-21-08"></a>

### Feature 21.08 — Verification reports

**Purpose and result.** Reconcile record totals, key fields and unmatched rows. Export unresolved differences for a data owner to sign off.

**Actor.** Data owner and manager.

**Entry screen.** Sync run > Verification report.

**Prerequisites.** Completed or partial run with source and target evidence.

**Priority and parent journey.** Medium · M21-F03.

**User-side journey and system behavior**

1. **Select run and verification scope.** Load authorized source/target counts, item outcomes and checkpoint identifiers.
2. **Compare stable keys and selected field values.** Calculate matches, discrepancies, duplicates and unresolved items; label inaccessible evidence.
3. **Review report and export permitted reconciliation.** Persist time, scope and totals, link each mismatch to recovery action.
4. **Request data-owner sign-off for unresolved differences.** Show missing keys and mismatched fields, capture approval or rejection with comment, and reopen the report/recovery items when the owner rejects the explanation.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select run and verification scope"] --> B["Compare source and target keys and fields"]
    B --> C{"Counts and values reconciled?"}
    C -->|Yes| D["Record verified report and export"]
    C -->|No| E["Export discrepancies and request owner sign-off"]
    E --> F{"Owner accepts discrepancy?"}
    F -->|Yes| G["Record signed-off partial outcome"]
    F -->|No| H["Reopen recovery items and reverify"]
    H --> B
```

**Edge cases and recovery**

- **Source changed after execution.** Show comparison time and changed records separately from original attempted outcomes.
- **Some target pages inaccessible.** Mark verification partial, avoid claiming complete match and ask for read grant.

**Acceptance criteria.** Report separates confirmed matches, failed/quarantined rows and unavailable evidence without inventing totals. Data-owner sign-off or rejection is recorded against the exact unresolved discrepancy report.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M21-F01 — Connect systems and define mapping

![Functional flow diagram and primary screen wireframe for Connect systems and define mapping](../assets/m21-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Connection wizard | Select source and destination and authorize test access. | Inspect schemas using granted reads; store connection refs and source/destination scope. |
| 2. Sync direction | Choose migration, one-way or two-way with recurrence and identity key. | Check write grants, conflict rule and loop prevention plan for bidirectional sync. |
| 3. Mapping | Map fields and accept AI suggestions only after review. | Validate type/required constraints, transformations, keys and possible data loss. |
| 4. Data quality | Set normalization, duplicates and invalid record rules. | Save job draft with quality policy and mapping revision. |

### Error and alternate path

- **Condition:** Missing key, incompatible schema or unapproved destination.
- **Recovery:** Block sync and show field-level corrections; keep read-only setup.

**Acceptance check.** Two-way sync defines conflict and loop rules before any mutation.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/sync-jobs | List sync jobs |
| POST /v1/workspaces/{workspace_id}/sync-jobs | Create sync job |
| PATCH /v1/workspaces/{workspace_id}/sync-jobs/{id} | Update sync job |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |
| PATCH /v1/workspaces/{workspace_id}/connections/{id} | Update connection |
| GET /v1/workspaces/{workspace_id}/data-tables | List data tables |
| POST /v1/workspaces/{workspace_id}/data-tables | Create data table |
| PATCH /v1/workspaces/{workspace_id}/data-tables/{id} | Update data table |

**Related target entities:** sync_jobs, connections, data_tables.

**Feature groups covered** — 21.01, 21.02, 21.03, 21.04.

## Flow M21-F02 — Preview and execute incremental sync

![Functional flow diagram and primary screen wireframe for Preview and execute incremental sync](../assets/m21-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Preview | Choose sample and inspect proposed changes. | Read scoped source/destination, normalize and compute diff without production writes. |
| 2. Preview | Review changed rows and approve tested mapping. | Store dry-run results against job revision, capture initial cursor and expected totals. |
| 3. Execution | Activate job or start authorized migration. | Create unique run, process batches using stable source keys and checkpoints; suppress reprocessing/echo. |
| 4. Progress | Inspect incremental cursor and per-item outcomes. | Persist successful writes/attempts and only advance cursor when eligible checkpoint committed. |

### Error and alternate path

- **Condition:** Target write uncertain, throttled or record conflicts.
- **Recovery:** Reconcile destination key before replay; isolate conflict/failure and continue safe items per policy.

**Acceptance check.** Incremental run processes changed records exactly once logically and does not echo two-way writes.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/sync-jobs | List sync jobs |
| POST /v1/workspaces/{workspace_id}/sync-jobs | Create sync job |
| PATCH /v1/workspaces/{workspace_id}/sync-jobs/{id} | Update sync job |
| GET /v1/workspaces/{workspace_id}/sync-runs | List sync runs |
| POST /v1/workspaces/{workspace_id}/sync-runs | Start a synchronization |
| GET /v1/workspaces/{workspace_id}/sync-items | List sync items |
| GET /v1/workspaces/{workspace_id}/runs | List runs |
| POST /v1/workspaces/{workspace_id}/runs | Start a manual run |

**Related target entities:** sync_jobs, sync_runs, sync_items, runs.

**Feature groups covered** — 21.05, 21.06.

## Flow M21-F03 — Recover and reconcile records

![Functional flow diagram and primary screen wireframe for Recover and reconcile records](../assets/m21-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Sync detail | Inspect failed items and current checkpoint. | Return redacted authorized per-item error, intended action and external result. |
| 2. Correction | Resolve bad row or mapping and preview repair. | Create revised mapping/record correction; validate expected result and version compatibility. |
| 3. Retry | Retry only eligible failed items. | Reuse stable destination identity, reconcile status and record attempts. |
| 4. Verification report | Compare counts, matched keys and unmatched fields. | Produce scoped reconciliation report with unresolved discrepancies and observed totals. |

### Error and alternate path

- **Condition:** Destination was changed externally while repair pending.
- **Recovery:** Show conflict, use configured resolution or ask data owner; do not overwrite automatically.

**Acceptance check.** Verification separates successful rows, unresolved errors, conflicts and duplicate suppression with traceable evidence.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/sync-runs | List sync runs |
| POST /v1/workspaces/{workspace_id}/sync-runs | Start a synchronization |
| GET /v1/workspaces/{workspace_id}/sync-items | List sync items |
| GET /v1/workspaces/{workspace_id}/incidents | List incidents |
| POST /v1/workspaces/{workspace_id}/incidents | Create incident |
| PATCH /v1/workspaces/{workspace_id}/incidents/{id} | Update incident |

**Related target entities:** sync_runs, sync_items, incidents.

**Interface details still to define.**

- usage-ledger has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 21.07, 21.08.

## Rules, state and acceptance

- Store cursor and operation identity separately from workflow imports. Source reading and target writing are governed per connection and purpose.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M21-F01 — Two-way sync defines conflict and loop rules before any mutation.
- [ ] M21-F02 — Incremental run processes changed records exactly once logically and does not echo two-way writes.
- [ ] M21-F03 — Verification separates successful rows, unresolved errors, conflicts and duplicate suppression with traceable evidence.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 24](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 07 Connections & secrets, 09 Runtime & dispatch, 10 Steps, retries & incidents, 11 Files & project data, 21 Document automation & data sync.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
