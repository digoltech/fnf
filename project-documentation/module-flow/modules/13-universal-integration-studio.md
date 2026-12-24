# 13. Universal Integration Studio

**Planned release:** R3  |  **Module priority:** Very High  |  **Feature groups:** 8

Give developers and business teams a workspace to build, test and distribute reusable connectors. The first release can expose the import wizard inside module 04.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Connector developer, security reviewer, catalog administrator |
| Entry point | Workspace > Developer > Integration Studio > New connector |
| Prerequisites | Provider spec or operation details, test connection, rights to distribute |
| Lifecycle | Draft → Validated → Tested → In review → Published → Installed/Retired |
| Relevant sprint tasks | 3.4–3.6; R3 expansion |
| Current repository baseline | Starter registry is fixed and only offline handlers. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [04. Integration management](./04-integration-management.md), [06. Credentials & security](./06-credentials-security.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md), [19. Automation marketplace](./19-automation-marketplace.md), [23. Embedded automation SDK](./23-embedded-automation-sdk.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

A connector developer opens Integration Studio within an authorized workspace and chooses a supported API or approved schema. They build a versioned, reviewed connector before distributing it to permitted teams.

```mermaid
flowchart TD
    A["Open Integration Studio and create connector draft"] --> B["Define operations and schema driven node forms"]
    B --> C{"Operation contract and access setup valid?"}
    C -->|Yes| D["Run connector tests against approved examples"]
    C -->|No| E["Fix schema, scope or validation issue"]
    E --> B
    D --> F["Submit exact release candidate for certification review"]
    F --> G["Publish approved version and inspect installs"]
```

Configure core operations (13.01, 13.02, 13.04, 13.05 and where approved 13.08), then configure access (13.03) and run review/testing (13.06). Distribution (13.07) publishes the reviewed digest and sends version-specific forms to the workflow builder. Breaking changes remain drafts until review.

The grouped journeys below provide the screen wireframes and domain handoffs. Each feature is detailed separately after the feature coverage table.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [13.01 Visual authoring](#feature-13-01) | Design REST operations and GraphQL queries. Define methods, arguments, headers, response mapping and error handling. | High | M13-F01 |
| [13.02 Import & generation](#feature-13-02) | Import OpenAPI, Swagger and Postman collections. Generate draft operations and database connectors from approved schemas. | High | M13-F01 |
| [13.03 Access setup](#feature-13-03) | Configure authentication tests, OAuth consent, refresh behavior and required scopes. Keep connection secrets outside packages. | High | M13-F02 |
| [13.04 Node forms](#feature-13-04) | Generate dynamic configuration screens with required fields, choices, dependent options and inline guidance. | High | M13-F01 |
| [13.05 Data & triggers](#feature-13-05) | Configure pagination, webhook registration and response transformations. Validate request and response schemas. | High | M13-F01 |
| [13.06 Testing & review](#feature-13-06) | Run connector tests against examples, inspect failures and route release candidates for certification and security review. | High | M13-F02 |
| [13.07 Distribution](#feature-13-07) | Version connectors, publish privately or to an approved catalog, generate documentation and track adoption and errors. | High | M13-F03 |
| [13.08 Advanced protocols](#feature-13-08) | Add SOAP operations and AI-generated connector code with manual inspection before trusted deployment. | Medium | M13-F01 |

## Individual feature flows

<a id="feature-13-01"></a>

### Feature 13.01 — Visual authoring

**Purpose and scope.** Design REST operations and GraphQL queries. Define methods, arguments, headers, response mapping and error handling.

**Actor, entry and prerequisites.** Connector developer enters Integration Studio > New connector > Operations. An approved service definition and authority to create workspace-owned operations are required.

**Priority and parent journey.** High, M13-F01.

**User-side flow**

1. **Choose REST or GraphQL in operation editor.** Display method/path or query/variables controls and create operation draft.
2. **Define arguments, headers and response/schema mapping.** Validate required types and permitted header placeholders.
3. **Configure error handling and preview request and mapped response from example.** Test schema/mapping with sanitized data and highlight validation errors.
4. **Save operation and preview node form.** Store schemas, request template and error branches with stable operation key; update configuration preview.

```mermaid
flowchart TD
    A["Select REST or GraphQL operation"] --> B["Define request, arguments and response mapping"]
    B --> C{"Contract validates against example?"}
    C -->|Yes| D["Save operation draft with stable key"]
    C -->|No| E["Highlight invalid mapping or header"]
    E --> B
    D --> F["Preview generated node configuration"]
```

**System behavior and state.** Operation draft stores protocol, input/output schemas, templated request and failure mapping. Deployment references reviewed immutable connector version.

**Edge cases and recovery**

- Dynamic header contains plaintext secret. Reject and prompt for connection-scoped reference.
- GraphQL variable type differs from argument. Highlight mapping and mark draft invalid until fixed.

**Acceptance check.** Save one REST method and GraphQL query with valid typed arguments, output mapping and errors; verify previews match definitions.

<a id="feature-13-02"></a>

### Feature 13.02 — Import & generation

**Purpose and scope.** Import OpenAPI, Swagger and Postman collections. Generate draft operations and database connectors from approved schemas.

**Actor, entry and prerequisites.** Developer opens Connector draft > Import specification with supported OpenAPI, Swagger, Postman file or approved data connection schema.

**Priority and parent journey.** High, M13-F01.

**User-side flow**

1. **Upload file or pick schema connection.** Parse within bounded environment and display endpoints/tables and warnings without invoking requests.
2. **Select desired operations and resolve duplicate names/unsupported dialects.** Preview stable operation IDs, schemas and manual fields.
3. **Review generated definitions and replace missing header/auth or mappings.** Mark each Draft or Invalid and strip secret-like values.
4. **Confirm selected operations.** Store source hash, provenance, definitions and outcomes; leave imports editable for review.

```mermaid
flowchart TD
    A["Select API specification or approved schema"] --> B["Parse and preview generated operations"]
    B --> C{"Selected definitions supported and valid?"}
    C -->|Yes| D["Create sanitized operation drafts"]
    C -->|No| E["Flag unsupported dialect or conflicts"]
    E --> B
    D --> F["Review draft for authentication and testing"]
```

**System behavior and state.** Proposed importer resolves references within bounded approved source and stores checksum and derived mappings. Imported operations are not executed/deployed automatically.

**Edge cases and recovery**

- Collection embeds tokens. Mask and exclude, show warning and require connection variable.
- Duplicate operation IDs or incompatible schemas exist. Preserve source reference and require rename or mapping before valid draft.

**Acceptance check.** Import two valid endpoints, exclude invalid duplicate and create editable schema-driven operations with sanitized provenance.

<a id="feature-13-03"></a>

### Feature 13.03 — Access setup

**Purpose and scope.** Configure authentication tests, OAuth consent, refresh behavior and required scopes. Keep connection secrets outside packages.

**Actor, entry and prerequisites.** Developer or integration admin enters Connector draft > Connection settings with authorized test account and permission to manage scopes.

**Priority and parent journey.** High, M13-F02.

**User-side flow**

1. **Choose auth method and required OAuth scopes, API-key location or connection params.** Validate provider metadata and explain secret fields without revealing values.
2. **Open provider authorization or connect test account.** Use expiring consent state and validated redirect, store scoped test connection reference.
3. **Run test and inspect refresh behavior.** Use approved test endpoint/scopes and show status, expiry and safe error.
4. **Save auth contract for release.** Package stores metadata and scopes; tokens remain separate encrypted connection secrets.

```mermaid
flowchart TD
    A["Configure auth and required scopes"] --> B["Create authorized test connection"]
    B --> C{"Consent and connection test pass?"}
    C -->|Yes| D["Save auth contract and verified connection reference"]
    C -->|No| E["Show missing scope or refresh issue"]
    E --> B
    D --> F["Proceed to operation testing"]
```

**System behavior and state.** Auth metadata and encrypted connection secrets are separate; connection test and execution recheck workspace, scopes, expiry and target authorization.

**Edge cases and recovery**

- OAuth state expired or wrong workspace. Reject callback without token binding and restart consent.
- Refresh token expired or granted scope insufficient. Mark revoked/insufficient and require reconnection, never silently broaden.

**Acceptance check.** Complete consent test with only declared scopes, verify refresh, and confirm exported package contains no token values.

<a id="feature-13-04"></a>

### Feature 13.04 — Node forms

**Purpose and scope.** Generate dynamic configuration screens with required fields, choices, dependent options and inline guidance.

**Actor, entry and prerequisites.** Connector author opens Operations > Form builder after defining typed input parameter schemas.

**Priority and parent journey.** High, M13-F01.

**User-side flow**

1. **Select required, optional, secret-reference and advanced fields.** Preview derives widgets, validation and required markers.
2. **Set choices and dependent options using approved lookup operations.** Preview field bindings; reject cycles and unsupported lookups.
3. **Enter example and switch parent choice.** Client/server validation shows missing input, incompatible choices or stale selection.
4. **Save form revision and open node preview.** Pin schema to operation version and store submitted values or scoped references.

```mermaid
flowchart TD
    A["Configure node widgets and dependencies"] --> B["Preview required and dependent option fields"]
    B --> C{"Input choices and dependencies valid?"}
    C -->|Yes| D["Save node form schema revision"]
    C -->|No| E["Mark cycle or invalid selection for correction"]
    E --> B
    D --> F["Render form in workflow node editor"]
```

**System behavior and state.** Store form metadata with operation contract and safe lookup references. Resolve choices within scope and validate submitted values at effect time against pinned schema.

**Edge cases and recovery**

- Lookup fails or returns no permitted choices. Show unavailable/empty retry state and unresolved field.
- Changing parent invalidates selected child. Clear child and block valid publication until new choice.

**Acceptance check.** Country selection updates regions, clears stale value and rejects required input through UI and validation API.

<a id="feature-13-05"></a>

### Feature 13.05 — Data & triggers

**Purpose and scope.** Configure pagination, webhook registration and response transformations. Validate request and response schemas.

**Actor, entry and prerequisites.** Connector author opens Operation > Data & triggers with request/response schema and declared pagination or webhook support.

**Priority and parent journey.** High, M13-F01.

**User-side flow**

1. **Choose pagination strategy and cursor/page mapping.** Validate token extraction and explicit page/record limit; preview next request.
2. **Configure webhook registration, event schema and signature verification.** Define scoped registration lifecycle and event identity with validation preview.
3. **Test transformations and webhook example.** Show schema, page accumulation and duplicate event result; malformed content produces typed error.
4. **Save contract and evidence.** Store pagination, callback and mapping policy and link isolated test run.

```mermaid
flowchart TD
    A["Define pagination and webhook options"] --> B["Test pages and sample signed event"]
    B --> C{"Responses and event identity valid?"}
    C -->|Yes| D["Save transformed output and trigger contract"]
    C -->|No| E["Correct invalid schema or callback configuration"]
    E --> B
    D --> F["Attach isolated test trace"]
```

**System behavior and state.** Proposed metadata specifies pagination bounds, response mapping, callback verification and registration lifecycle. Cursor and event identity are recorded; secrets excluded from logs.

**Edge cases and recovery**

- Provider repeats cursor. Stop bounded pagination, report loop and preserve partial result according to policy.
- Invalid webhook signature or repeated valid event. Reject invalid; deduplicate valid logical event without second run.

**Acceptance check.** Three pages map validated rows within limit; signed event accepts once and replay produces no duplicate logical run.

<a id="feature-13-06"></a>

### Feature 13.06 — Testing & review

**Purpose and scope.** Run connector tests against examples, inspect failures and route release candidates for certification and security review.

**Actor, entry and prerequisites.** Author or reviewer enters Release candidate > Tests & Review with saved digest and scoped test connection or mocks.

**Priority and parent journey.** High, M13-F02.

**User-side flow**

1. **Choose examples, expected outputs and negative cases.** Record digest and validate setup.
2. **Run tests and inspect mapped outputs and errors.** Isolated runner captures redacted request/effect evidence and marks exact operation results.
3. **Fix failed operation or scope and rerun.** Create new draft digest and stale old evidence while retaining outcomes.
4. **Submit passing candidate for certification/security review.** Reviewer sees tests, scopes, digest and can approve, reject or request changes.

```mermaid
flowchart TD
    A["Pin release candidate and examples"] --> B["Execute connector tests and inspect failures"]
    B --> C{"Tests and required checks passing?"}
    C -->|Yes| D["Submit exact digest for reviewer decision"]
    C -->|No| E["Correct contract or scope and rerun"]
    E --> B
    D --> F["Record certification decision"]
```

**System behavior and state.** Store operation results, digest, redacted trace and authorized review decision. Proposed certification transitions require matching review policy and exact artifact version.

**Edge cases and recovery**

- Schema changes after passing tests. Digest mismatch prevents certification until fresh tests.
- Case attempts production write. Block in sandbox and identify unsafe request; no external send.

**Acceptance check.** Invalid response mapping fails test, corrected digest gets fresh evidence and unreviewed version remains unpublished.

<a id="feature-13-07"></a>

### Feature 13.07 — Distribution

**Purpose and scope.** Version connectors, publish privately or to an approved catalog, generate documentation and track adoption and errors.

**Actor, entry and prerequisites.** Release owner enters Releases, installer enters approved catalog/private library. Reviewed connector digest required.

**Priority and parent journey.** High, M13-F03.

**User-side flow**

1. **Choose private or approved shared publication channel.** Display release notes, immutable version, scopes and eligibility.
2. **Preview generated docs and confirm approved release.** Catalog writes eligible metadata and access policy without secrets.
3. **Installer selects version and reviews permissions, dependencies and connections.** Validate entitlement/runtime compatibility and create version-pinned scoped install.
4. **Open Adoption and errors.** Show authorized counts and redacted error aggregates; prepare reviewed update without editing existing release.

```mermaid
flowchart TD
    A["Select reviewed release digest and channel"] --> B["Preview package docs and access scope"]
    B --> C{"Channel approval and digest valid?"}
    C -->|Yes| D["Publish version for eligible installers"]
    C -->|No| E["Keep draft hidden and correct review issue"]
    E --> B
    D --> F["Track installs and redacted errors"]
```

**System behavior and state.** Connector version and catalog access are immutable release metadata. Scoped install references version and local connection; aggregates remain authorized/redacted.

**Edge cases and recovery**

- Public channel lacks approval. Keep private draft hidden from unauthorized catalog searches.
- New version changes required field. Existing install remains pinned and upgrade requires explicit migration/testing.

**Acceptance check.** Team installs approved version, sees docs/permissions and retains pinned behavior after newer release.

<a id="feature-13-08"></a>

### Feature 13.08 — Advanced protocols

**Purpose and scope.** Add SOAP operations and AI-generated connector code with manual inspection before trusted deployment.

**Actor, entry and prerequisites.** Advanced developer enters Operation > Advanced protocol for approved service. Policy allows SOAP or reviewed code in isolated runtime.

**Priority and parent journey.** Medium, M13-F01.

**User-side flow**

1. **Choose SOAP or code-assisted connector.** Show WSDL/message definition or generated draft and required capabilities.
2. **Provide approved schema/prompt and inspect request envelope/source changes.** Generated artifacts remain drafts; flag targets, secret access and dependencies.
3. **Run isolated example against mock or permitted test endpoint.** Capture request/response diagnostics and sandbox failures, without production credentials.
4. **Submit inspected artifact/evidence to trusted reviewer.** Only approved digest proceeds, recording review decision and runtime limits.

```mermaid
flowchart TD
    A["Choose advanced protocol draft"] --> B["Review envelope or generated source"]
    B --> C{"Code and isolated test acceptable?"}
    C -->|Yes| D["Submit reviewed artifact for certification"]
    C -->|No| E["Block unsafe capability and edit source"]
    E --> B
    D --> F["Attach approval to immutable release digest"]
```

**System behavior and state.** Proposed advanced adapter handles bounded XML and sandboxed reviewed artifacts with explicit capabilities, provenance, digest and review evidence.

**Edge cases and recovery**

- SOAP XML contains prohibited external entity or remote import. Reject offending contract reference without runtime resolution.
- Generated code attempts unauthorized network/filesystem access. Sandbox denies and requires manual inspection/correction.

**Acceptance check.** SOAP example passes isolated test, while generated code with unauthorized filesystem access fails before trusted deployment.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M13-F01 — Author connector package and node forms

![Functional flow diagram and primary screen wireframe for Author connector package and node forms](../assets/m13-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Studio New | Create package or import OpenAPI/Swagger/Postman/database schema. | Parse non-executably, assign connector and operation IDs, flag unsupported protocols. |
| 2. Operation authoring | Define REST/GraphQL, SOAP candidate, mapping, pagination and webhooks. | Validate request/response types, error contract, constraints and approved endpoints. |
| 3. Form editor | Set required fields, dynamic options, dependent choices and guidance. | Generate form metadata from typed schema; prevent arbitrary unsafe expressions or secret defaults. |
| 4. Draft validation | Review AI-generated code or advanced protocol proposal. | Keep generated implementation in review path; validate manifest, package and runtime restrictions. |

### Error and alternate path

- **Condition:** Unsupported auth protocol, schema cycle, arbitrary code or unsafe endpoint.
- **Recovery:** Mark unsupported and require restricted review; block publish.

**Acceptance check.** One internal API operation yields matching editor form and typed worker operation contract.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/connector-drafts | List connector drafts |
| POST /v1/workspaces/{workspace_id}/connector-drafts | Create connector draft |
| PATCH /v1/workspaces/{workspace_id}/connector-drafts/{id} | Update connector draft |
| GET /v1/workspaces/{workspace_id}/node-types | List node types |
| GET /v1/workspaces/{workspace_id}/connector-versions | List connector versions |

**Related target entities:** connector_drafts, node_types, connector_versions.

**Feature groups covered** — 13.01, 13.02, 13.04, 13.05, 13.08.

## Flow M13-F02 — Authorize and certify connector

![Functional flow diagram and primary screen wireframe for Authorize and certify connector](../assets/m13-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Auth setup | Configure API key/OAuth consent, refresh and scopes. | Save auth metadata, not tokens, then bind authorized test credential. |
| 2. Testing | Run positive, pagination, expiry and error cases. | Validate provider responses and redacted logs in test environment; capture fixtures. |
| 3. Review | Submit candidate with permissions and test report. | Record immutable manifest digest and reviewer grants; check version compatibility and outbound policy. |
| 4. Review | Approve or request changes. | Publish eligible private connector version or send to draft with review feedback. |

### Error and alternate path

- **Condition:** Certification or test fails.
- **Recovery:** Keep candidate unpublished and show precise review blockers.

**Acceptance check.** A reviewer sees scope and fixture evidence; failed test prevents certification.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/connector-drafts | List connector drafts |
| POST /v1/workspaces/{workspace_id}/connector-drafts | Create connector draft |
| PATCH /v1/workspaces/{workspace_id}/connector-drafts/{id} | Update connector draft |
| POST /v1/workspaces/{workspace_id}/connector-drafts/{id}/submit | Submit for review |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |
| PATCH /v1/workspaces/{workspace_id}/connections/{id} | Update connection |
| GET /v1/workspaces/{workspace_id}/connector-versions | List connector versions |
| GET /v1/workspaces/{workspace_id}/test-suites | List test suites |
| POST /v1/workspaces/{workspace_id}/test-suites | Create test suite |
| PATCH /v1/workspaces/{workspace_id}/test-suites/{id} | Update test suite |

**Related target entities:** connector_drafts, connections, connector_versions, test_suites.

**Interface details still to define.**

- reviews has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 13.03, 13.06.

## Flow M13-F03 — Distribute and maintain version

![Functional flow diagram and primary screen wireframe for Distribute and maintain version](../assets/m13-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Release | Select private distribution or reviewed catalog submission. | Enforce publication permission and sanitize package metadata; marketplace path requires further listing review. |
| 2. Catalog | Authorized builder installs pinned connector version. | Create workspace installation and expose node metadata; request local connection grants. |
| 3. Version management | Publish compatible update and compare installs. | Produce compatibility report, deprecation notice and dependency impact. |
| 4. Usage | Inspect adoption and errors; offer existing consumers migration. | Link affected drafts and test results; keep installed pin unchanged until migration. |

### Error and alternate path

- **Condition:** Published version has vulnerability or incompatible external API.
- **Recovery:** Mark version unavailable/deprecated, identify dependencies and route to safe updated release.

**Acceptance check.** Private connector v1 can be installed and v2 adoption requires explicit compatibility-tested update.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/connector-versions | List connector versions |
| GET /v1/workspaces/{workspace_id}/connector-installs | List connector installs |
| POST /v1/workspaces/{workspace_id}/connector-installs | Create connector install |
| PATCH /v1/workspaces/{workspace_id}/connector-installs/{id} | Update connector install |
| GET /v1/workspaces/{workspace_id}/connectors | List connectors |
| GET /v1/workspaces/{workspace_id}/listings | List listings |
| POST /v1/workspaces/{workspace_id}/listings | Create listing |
| PATCH /v1/workspaces/{workspace_id}/listings/{id} | Update listing |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |

**Related target entities:** connector_versions, connector_installs, connectors, listings, usage_ledger.

**Feature groups covered** — 13.07.

## Rules, state and acceptance

- Package definitions and customer code have separate trust boundaries. Registry publishes validated versions; connections stay tenant-local.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M13-F01 — One internal API operation yields matching editor form and typed worker operation contract.
- [ ] M13-F02 — A reviewer sees scope and fixture evidence; failed test prevents certification.
- [ ] M13-F03 — Private connector v1 can be installed and v2 adoption requires explicit compatibility-tested update.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 16](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 06 Connector registry & SDK, 07 Connections & secrets, 08 Triggers, schedules & forms, 16 Testing & migration assistant, 18 Metering, analytics & audit, 23 Marketplace & licensing.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
