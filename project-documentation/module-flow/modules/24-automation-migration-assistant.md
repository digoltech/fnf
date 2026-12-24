# 24. Automation migration assistant

**Planned release:** R1  |  **Module priority:** Very High  |  **Feature groups:** 8

Reduce switching effort by importing an existing workflow into a private draft. Start with a documented subset of n8n JSON exports.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Migration engineer, customer owner, builder, reviewer |
| Entry point | Workspace > Migration > Import workflow |
| Prerequisites | Authorized n8n export, target project and node registry |
| Lifecycle | Uploaded → Inspected → Mapped → Needs setup → Verified → Draft/review |
| Relevant sprint tasks | 3.11–3.12,5.12 |
| Current repository baseline | No n8n import; own basic graph schema only. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [04. Integration management](./04-integration-management.md), [06. Credentials & security](./06-credentials-security.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md), [13. Universal Integration Studio](./13-universal-integration-studio.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

The module flow begins from its product navigation entry point. The primary feature groups below define independent entry points and handoffs; the individual feature flows then expand each named operation.

```mermaid
flowchart TD
    A["Open Migration assistant"] --> B["Upload and inspect source export"]
    B --> C["Inventory source nodes, expressions and edges"]
    C --> D{"Source format supported?"}
    D -->|Yes| E["Map nodes, translate expressions and reconnect credentials"]
    E --> F["Compare mock outputs and coverage"]
    F --> G["Review compatibility report and open private draft"]
    D -->|No| H["Reject invalid source or return to mapping"]
    H --> C
```

### Module navigation and feature handoffs

- **M24-F01.** Import & inspection, Node mapping, Expression conversion, AI assistance.
- **M24-F02.** Credential reconnection, Correction interface.
- **M24-F03.** Verification, Bulk & more platforms.

A feature can be opened independently from its relevant screen when its prerequisites are met. System transitions, access checks and failure paths follow the parent lifecycle rather than creating a separate execution engine.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [24.01 Import & inspection](#feature-24-01) | Parse uploaded workflow JSON without executing it. Inventory node versions, triggers, expressions, connections and credential references. | High | M24-F01 |
| [24.02 Node mapping](#feature-24-02) | Translate supported actions and triggers using versioned rules. Identify incompatible settings and unsupported custom nodes. | High | M24-F01 |
| [24.03 Expression conversion](#feature-24-03) | Translate supported references and expressions. Suggest equivalent graph structures where the source control flow differs. | High | M24-F01 |
| [24.04 AI assistance](#feature-24-04) | Draft mappings for uncertain operations and explain assumptions. Require user confirmation for ambiguous replacements. | High | M24-F01 |
| [24.05 Credential reconnection](#feature-24-05) | Replace source credential references with local connections. Never assume a source token can be transferred. | High | M24-F02 |
| [24.06 Correction interface](#feature-24-06) | Show source and target side by side with manual fixes, unresolved dependencies and estimated migration effort and cost. | High | M24-F02 |
| [24.07 Verification](#feature-24-07) | Simulate representative inputs, compare outputs and issue a compatibility score and report. Keep incomplete imports unpublished. | High | M24-F03 |
| [24.08 Bulk & more platforms](#feature-24-08) | Add batch migration and investigate Zapier, Make, Pabbly Connect and Microsoft Power Automate subject to accessible exports and APIs. | Medium | M24-F03 |

## Individual feature flows

The following feature specifications expand the parent journeys into the user-facing interaction and corresponding backend behavior. Each flow is a proposed implementation contract for the named source feature.

<a id="feature-24-01"></a>

### Feature 24.01 — Import & inspection

**Purpose and result.** Parse uploaded workflow JSON without executing it. Inventory node versions, triggers, expressions, connections and credential references.

**Actor.** Migration engineer.

**Entry screen.** Migration > Import n8n workflow.

**Prerequisites.** Authorized source JSON and target project.

**Priority and parent journey.** High · M24-F01.

**User-side journey and system behavior**

1. **Choose source platform, target and upload export.** Validate file type/size and parse JSON without evaluating code or making provider calls; store source hash and import job.
2. **Review discovered triggers, node versions, edges, expressions and credential IDs.** Classify supported, ambiguous and unsupported nodes, show dependencies and redacted source preview.
3. **Confirm inspection and begin mapping.** Persist source inventory and target job state, create private draft plan only after supported parse.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose source platform, target and upload export"] --> B["Review discovered triggers, node versions, edges, expressions and credential IDs"]
    B --> C{"Source format and dependency graph parseable?"}
    C -->|Yes| D["Open node mapping with inventory"]
    C -->|No| E["Show source error or unsupported file"]
    E --> B
```

**Edge cases and recovery**

- **Malformed export or unsupported version.** Identify parser/error location; keep job failed/unlinked and permit corrected upload.
- **Source has inline secrets or arbitrary code.** Redact and never execute; list unsupported operation and require local reconnection/manual replacement.

**Acceptance criteria.** Valid n8n export produces an inventory with direct counts and source references without performing any external action.

<a id="feature-24-02"></a>

### Feature 24.02 — Node mapping

**Purpose and result.** Translate supported actions and triggers using versioned rules. Identify incompatible settings and unsupported custom nodes.

**Actor.** Migration engineer.

**Entry screen.** Migration job > Node mapping.

**Prerequisites.** Inspected source graph and compatible target registry.

**Priority and parent journey.** High · M24-F01.

**User-side journey and system behavior**

1. **Open mapping grid and inspect each source type/version.** Apply versioned direct mapping rules and show candidate node contracts, preserve source IDs.
2. **Confirm direct mapping or pick reviewed replacement.** Translate known parameters and check port structure; mark unsupported or ambiguous nodes as unresolved.
3. **Validate generated target graph preview.** Store mapping decisions and target node IDs, compute direct mapping percentage independently of test outcome.

**Feature decision flow**

```mermaid
flowchart TD
    A["Open mapping grid and inspect each source type/version"] --> B["Confirm direct mapping or pick reviewed replacement"]
    B --> C{"Source node maps to supported contract?"}
    C -->|Yes| D["Add mapped target node"]
    C -->|No| E["Mark unresolved and choose manual equivalent"]
    E --> B
```

**Edge cases and recovery**

- **Custom source node has no equivalent.** Show unavailable operation and suggested integration import as separate action; do not invent executable mapping.
- **Source node version differs from rule.** Mark ambiguous, compare supported parameters and require correction.

**Acceptance criteria.** Each source node is traceable to direct, assisted, manual or unresolved mapping with accurate counts.

<a id="feature-24-03"></a>

### Feature 24.03 — Expression conversion

**Purpose and result.** Translate supported references and expressions. Suggest equivalent graph structures where the source control flow differs.

**Actor.** Workflow builder.

**Entry screen.** Migration job > Expressions.

**Prerequisites.** Mapped source and target nodes with schema context.

**Priority and parent journey.** High · M24-F01.

**User-side journey and system behavior**

1. **Inspect source expression references and target field mapping.** Parse supported expression patterns safely; resolve source node references using mapping IDs.
2. **Preview target equivalent and sample evaluation.** Show redacted before/after value and type; label unsupported custom code/transforms.
3. **Accept verified expression or edit manually.** Persist translation decision in target draft; block unresolved required expression from activation.
4. **Review graph structure when expressions cannot translate directly.** Propose a split, merge or conditional branch using supported target nodes; show a source-to-target graph diff and require a representative fixture to prove equivalent behavior before acceptance.

**Feature decision flow**

```mermaid
flowchart TD
    A["Inspect source expression and mapped node references"] --> B["Preview target expression with fixture"]
    B --> C{"Supported syntax and equivalent result?"}
    C -->|Yes| D["Apply validated target reference"]
    C -->|No| E["Propose manual rewrite or branch/merge graph diff"]
    E --> F{"Reviewer verifies fixture equivalence?"}
    F -->|Yes| G["Apply reviewed transformation to draft"]
    F -->|No| H["Keep expression and branch unresolved"]
```

**Edge cases and recovery**

- **Source reference points to unmapped node.** Mark unresolved dependency with source node link; do not substitute arbitrary value.
- **Expression invokes unsupported code or function.** Do not execute source; flag manual rewrite and require fixture proof. If control-flow differs, show a proposed graph transformation and keep the affected branch unresolved until the fixture passes.

**Acceptance criteria.** Supported expression gives equivalent sample output and unsupported code remains blocked.

<a id="feature-24-04"></a>

### Feature 24.04 — AI assistance

**Purpose and result.** Draft mappings for uncertain operations and explain assumptions. Require user confirmation for ambiguous replacements.

**Actor.** Migration engineer and AI assistant user.

**Entry screen.** Migration job > Assisted mappings.

**Prerequisites.** Approved model/budget, redacted import context, unresolved source item.

**Priority and parent journey.** High · M24-F01.

**User-side journey and system behavior**

1. **Select ambiguous mapping and ask AI for candidate.** Send sanitized source metadata and allowed registry contracts to approved AI gateway.
2. **Review suggested operation, assumptions and configuration diff.** Validate JSON/schema and flag unverified semantics/confidence; show direct source references.
3. **Accept/edit candidate and run target validation.** Record user decision and mapping origin, leave unresolved if required details remain missing.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select ambiguous mapping and ask AI for candidate"] --> B["Review suggested operation, assumptions and configuration diff"]
    B --> C{"Suggestion valid and accepted?"}
    C -->|Yes| D["Save assisted mapping proposal"]
    C -->|No| E["Request clarification or manual correction"]
    E --> B
```

**Edge cases and recovery**

- **AI proposes unsupported operation/policy violation.** Reject invalid proposal and retain unresolved item and original source evidence.
- **Provider unavailable or response malformed.** Keep existing mapping, show failure and allow manual correction.

**Acceptance criteria.** Assisted conversion is explicitly reviewed and invalid output cannot become executable target graph.

<a id="feature-24-05"></a>

### Feature 24.05 — Credential reconnection

**Purpose and result.** Replace source credential references with local connections. Never assume a source token can be transferred.

**Actor.** Connection owner and builder.

**Entry screen.** Migration job > Credentials checklist.

**Prerequisites.** Mapped target operations and approved provider accounts.

**Priority and parent journey.** High · M24-F02.

**User-side journey and system behavior**

1. **Review source credential references mapped to target needs.** Identify provider/auth/scope requirements and list missing local bindings; do not display source token.
2. **Authorize test and eligible target accounts via connection wizard.** Verify grant/environment, vault local credential and record health.
3. **Bind approved connection to mapping and retest required operation.** Store connection reference and update setup status; keep source credential reference for audit only.

**Feature decision flow**

```mermaid
flowchart TD
    A["Review source credential references mapped to target needs"] --> B["Authorize test and eligible target accounts via connection wizard"]
    B --> C{"All required target bindings healthy and authorized?"}
    C -->|Yes| D["Mark credential setup ready"]
    C -->|No| E["Reconnect or request grant"]
    E --> B
```

**Edge cases and recovery**

- **Source token exists in export.** Mask and discard secret content, prompt for target authorization without reusing source token.
- **One operation requires scope missing from new token.** Show precise grant gap and disable affected node publication until authorized.

**Acceptance criteria.** Imported graph uses new local connection IDs; no source credential copied into target graph JSON.

<a id="feature-24-06"></a>

### Feature 24.06 — Correction interface

**Purpose and result.** Show source and target side by side with manual fixes, unresolved dependencies and estimated migration effort and cost.

**Actor.** Migration engineer and reviewer.

**Entry screen.** Migration job > Correction interface.

**Prerequisites.** Private target draft with mapping issue list.

**Priority and parent journey.** High · M24-F02.

**User-side journey and system behavior**

1. **Select unresolved node or edge in side-by-side graph.** Highlight linked source/target IDs and display redacted property differences and supported alternatives.
2. **Correct target config, connection, edge or expression.** Validate affected node and required ports, maintain source-to-target trace and update issue status.
3. **Save revised target graph and review effort/compatibility summary.** Persist private draft revision and resolved/unresolved decisions, route to verification when valid.

**Feature decision flow**

```mermaid
flowchart TD
    A["Select unresolved node or edge in side-by-side graph"] --> B["Correct target config, connection, edge or expression"]
    B --> C{"No blocking unresolved mapping or schema errors?"}
    C -->|Yes| D["Open verification suite"]
    C -->|No| E["Return to precise correction item"]
    E --> B
```

**Edge cases and recovery**

- **Correction changes branch semantics.** Show changed route in graph diff, require explicit reviewer decision and fresh tests.
- **Another collaborator changed target revision.** Return conflict and compare versions instead of overwriting edits.

**Acceptance criteria.** Each correction is auditable and incomplete target remains unpublished.

<a id="feature-24-07"></a>

### Feature 24.07 — Verification

**Purpose and result.** Simulate representative inputs, compare outputs and issue a compatibility score and report. Keep incomplete imports unpublished.

**Actor.** QA engineer and migration owner.

**Entry screen.** Migration job > Verification.

**Prerequisites.** Corrected target revision and representative source expected outputs.

**Priority and parent journey.** High · M24-F03.

**User-side journey and system behavior**

1. **Choose sample inputs and source baseline outputs.** Validate permitted fixtures, pin target checksum and label any external action needing mock.
2. **Run target simulation and compare source expected routes/outputs.** Capture redacted effects and output differences, mark passed, failed or unverified scenarios.
3. **Review compatibility report and request eligible review.** Separate direct mapping ratio, setup checklist and verified test rate; attach evidence to target draft.

**Feature decision flow**

```mermaid
flowchart TD
    A["Choose sample inputs and source baseline outputs"] --> B["Run target simulation and compare source expected routes/outputs"]
    B --> C{"Required behavior verified by fixtures?"}
    C -->|Yes| D["Mark ready for review and open draft"]
    C -->|No| E["Return to mapping or supply evidence"]
    E --> B
```

**Edge cases and recovery**

- **Source baseline unavailable.** Mark scenario unverified and request example rather than claiming compatibility.
- **Target would attempt production write.** Block in simulation, require fixture/mock and show exact node.

**Acceptance criteria.** Report distinguishes direct mapping percentage from observed test success and blocks incomplete imports.

<a id="feature-24-08"></a>

### Feature 24.08 — Bulk & more platforms

**Purpose and result.** Add batch migration and investigate Zapier, Make, Pabbly Connect and Microsoft Power Automate subject to accessible exports and APIs.

**Actor.** Migration administrator.

**Entry screen.** Migration > Batch queue.

**Prerequisites.** Authorized exports, supported adapters and target workspace capacity.

**Priority and parent journey.** Medium · M24-F03.

**User-side journey and system behavior**

1. **Upload multiple supported exports and choose target projects.** Validate adapter version, hash each source, deduplicate per target and create independent job IDs.
2. **Review queue and assign mapping/verification owners.** Show statuses, source/target dependencies, estimated effort and per-job blockers.
3. **Run inspection/conversion batch and open individual reports.** Process jobs independently, retain individual correction/approval requirements and allow eligible retry.

**Feature decision flow**

```mermaid
flowchart TD
    A["Upload multiple supported exports and choose target projects"] --> B["Review queue and assign mapping/verification owners"]
    B --> C{"Each item parsed and target scope valid?"}
    C -->|Yes| D["Queue independent mapping jobs"]
    C -->|No| E["Isolate failed/unsupported export"]
    E --> B
```

**Edge cases and recovery**

- **Same export submitted twice for same target.** Return existing job or require explicit new-copy decision; do not duplicate drafts silently.
- **One source platform adapter unavailable.** Block only affected item and explain allowed adapters, continue eligible batch.

**Acceptance criteria.** Batch contains separate identifiable job outcomes and each completed workflow retains its individual verification report.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M24-F01 — Import and analyze source workflow

![Functional flow diagram and primary screen wireframe for Import and analyze source workflow](../assets/m24-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Import | Upload supported n8n JSON export and choose target project. | Parse without evaluating code or executing workflow; store source hash and scoped import job. |
| 2. Inspection | Review triggers, source node versions, edges/credentials and expressions. | Inventory and classify operation compatibility; mark unsupported/custom nodes and expressions. |
| 3. Mapping | Apply versioned direct mappings or ask AI for uncertain conversion. | Generate target graph proposal constrained to registry; translate supported references and show assumptions. |
| 4. Mapping review | Inspect side-by-side node difference and confirm choices. | Store each mapping decision and unresolved dependencies; calculate direct mapping ratio. |

### Error and alternate path

- **Condition:** Malformed export, unknown node or source code requires unsupported sandbox.
- **Recovery:** Report exact node and keep unmapped placeholder for manual correction; never execute import.

**Acceptance check.** 50-node export produces correct direct/AI/manual counts and source credential references remain unbound.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/workflow-imports | List workflow imports |
| POST /v1/workspaces/{workspace_id}/workflow-imports | Analyze an imported graph |
| GET /v1/workspaces/{workspace_id}/node-mappings | List node mappings |
| PATCH /v1/workspaces/{workspace_id}/node-mappings/{id} | Update node mapping |
| GET /v1/workspaces/{workspace_id}/node-types | List node types |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| GET /v1/workspaces/{workspace_id}/prompts | List prompts |
| POST /v1/workspaces/{workspace_id}/prompts | Create prompt |
| POST /v1/workspaces/{workspace_id}/ai-drafts/{id}/apply | Apply a reviewed draft |

**Related target entities:** workflow_imports, node_mappings, node_types, workflows, model_calls, ai_drafts, prompts.

**Feature groups covered** — 24.01, 24.02, 24.03, 24.04.

## Flow M24-F02 — Correct and reconnect dependencies

![Functional flow diagram and primary screen wireframe for Correct and reconnect dependencies](../assets/m24-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Correction interface | Select unresolved node and inspect source configuration. | Show redacted source, target schema, suggested alternative and unsupported gaps. |
| 2. Node correction | Choose equivalent installed connector or draft private operation. | Validate target ports and mapping; maintain trace from source to target IDs. |
| 3. Credential setup | Authorize local connection for target node. | Bind valid target environment grants; never transfer source token. |
| 4. Draft | Save corrected graph and run validation. | Persist private target draft and item status; block unresolved execution path. |

### Error and alternate path

- **Condition:** Provider unavailable or source expression has no equivalent.
- **Recovery:** Require manual rewrite/explicit exclusion and document impact; keep incomplete draft unpublished.

**Acceptance check.** Imported graph retains source-target mapping and required connections are reauthorized locally.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/workflow-imports | List workflow imports |
| POST /v1/workspaces/{workspace_id}/workflow-imports | Analyze an imported graph |
| GET /v1/workspaces/{workspace_id}/node-mappings | List node mappings |
| PATCH /v1/workspaces/{workspace_id}/node-mappings/{id} | Update node mapping |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |
| PATCH /v1/workspaces/{workspace_id}/connections/{id} | Update connection |
| GET /v1/workspaces/{workspace_id}/connector-drafts | List connector drafts |
| POST /v1/workspaces/{workspace_id}/connector-drafts | Create connector draft |
| PATCH /v1/workspaces/{workspace_id}/connector-drafts/{id} | Update connector draft |

**Related target entities:** workflow_imports, node_mappings, workflows, connections, connector_drafts.

**Feature groups covered** — 24.05, 24.06.

## Flow M24-F03 — Verify compatibility and support migration batches

![Functional flow diagram and primary screen wireframe for Verify compatibility and support migration batches](../assets/m24-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Verification | Import representative expected source outputs and sample inputs. | Pin target graph and fixtures, validate sensitive fields, label unavailable baselines. |
| 2. Simulation | Run target with mocks and compare output/attempted effects. | Calculate pass/fail/unverified scenarios, identify incompatible nodes and differences. |
| 3. Report | Review direct mapping ratio separately from test pass rate. | Create compatibility and manual-setup report; require eligible reviewer before publish. |
| 4. Batch import | Queue authorized additional exports or supported platform adapters. | Deduplicate by file/source hash and target, track each workflow job independently. |

### Error and alternate path

- **Condition:** Comparison fails or sample unavailable.
- **Recovery:** Report failure/unverified rather than implying readiness; keep target unpublished.

**Acceptance check.** Compatibility report exposes direct mapping, unresolved nodes, credential setup and tested output separately.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/workflow-imports | List workflow imports |
| POST /v1/workspaces/{workspace_id}/workflow-imports | Analyze an imported graph |
| GET /v1/workspaces/{workspace_id}/node-mappings | List node mappings |
| PATCH /v1/workspaces/{workspace_id}/node-mappings/{id} | Update node mapping |
| GET /v1/workspaces/{workspace_id}/test-suites | List test suites |
| POST /v1/workspaces/{workspace_id}/test-suites | Create test suite |
| PATCH /v1/workspaces/{workspace_id}/test-suites/{id} | Update test suite |
| GET /v1/workspaces/{workspace_id}/test-results | List test results |
| POST /v1/workspaces/{workspace_id}/test-results | Execute a test case |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/publish | Publish a revision |

**Related target entities:** workflow_imports, node_mappings, test_suites, test_results, workflows.

**Feature groups covered** — 24.07, 24.08.

## Rules, state and acceptance

- Imports remain private drafts until user reviews, credentials are reconnected and tests pass. Source script never executes during import.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M24-F01 — 50-node export produces correct direct/AI/manual counts and source credential references remain unbound.
- [ ] M24-F02 — Imported graph retains source-target mapping and required connections are reauthorized locally.
- [ ] M24-F03 — Compatibility report exposes direct mapping, unresolved nodes, credential setup and tested output separately.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 27](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 04 Workflow authoring, 06 Connector registry & SDK, 07 Connections & secrets, 13 AI gateway & generation, 16 Testing & migration assistant.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
