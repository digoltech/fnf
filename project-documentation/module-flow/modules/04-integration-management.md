# 04. Integration management

**Planned release:** R1  |  **Module priority:** High  |  **Feature groups:** 14

Help a workflow builder connect an unfamiliar application directly from the editor. Module 13 covers the full lifecycle of reusable connector packages.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Builder, connector administrator, developer |
| Entry point | Project > Integrations / Editor > Add app |
| Prerequisites | Provider access, test endpoint, connection permission |
| Lifecycle | Discovered → Draft → Tested → Installed → Bound → Healthy/Degraded |
| Relevant sprint tasks | 3.1–3.6,3.9,4.1 |
| Current repository baseline | Only pure local node handlers in starter. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [06. Credentials & security](./06-credentials-security.md), [13. Universal Integration Studio](./13-universal-integration-studio.md), [25. AI cost & model management](./25-ai-cost-model-management.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

A builder opens the project Integrations catalog or Add app from the editor, searches an installed integration, or creates a draft operation through an authorized API document, Postman collection, OpenAPI schema, cURL request or visual designer (04.01-04.05). Schema discovery refines the operation's inputs/outputs and standard CRUD generation exposes individually validated actions (04.09, 04.11). The developer tests through the isolated playground, publishes or installs a pinned version and binds the permitted credential in the consuming workflow (04.07, 04.10, 04.14). Once in use, health monitoring and change detection surface provider faults or schema drift, fallback recommendations offer reviewed alternatives and usage analytics provide scoped cost evidence (04.06, 04.08, 04.12-04.13). Module 06 owns connection secrets, Module 13 owns broader connector packaging, and Modules 01-02 consume pinned operations.

```mermaid
flowchart TD
    A["Open integrations catalog or editor Add app"] --> B{"Compatible installed operation available?"}
    B -->|Yes| G["Select pinned connector version"]
    B -->|No| C["Import API source or design operation"]
    C --> D["Define schemas mappings auth and effect"]
    D --> E{"Playground test and validation passed?"}
    E -->|No| F["Review issue and revise draft"]
    F --> D
    E -->|Yes| G
    G --> H["Install allowed version and bind credential"]
    H --> I["Add operation to workflow and execute"]
    I --> J{"Health or contract change detected?"}
    J -->|Yes| F
    J -->|No| K["Review operation health and usage"]
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [04.01 AI connector drafts](#feature-04-01) | Read API documentation and propose an initial connector. | High | M04-F01 |
| [04.02 Postman import](#feature-04-02) | Turn collection requests into reusable operations. | High | M04-F01 |
| [04.03 OpenAPI import](#feature-04-03) | Build operations and input forms from Swagger or OpenAPI files. | High | M04-F01 |
| [04.04 cURL conversion](#feature-04-04) | Extract settings and turn one request into a reusable action. | High | M04-F01 |
| [04.05 Visual designer](#feature-04-05) | Configure an endpoint, headers and parameters through forms. | High | M04-F01 |
| [04.06 Health monitoring](#feature-04-06) | Track availability, response times and failure rates. | High | M04-F03 |
| [04.07 Connector versions](#feature-04-07) | Keep older operations available while customers upgrade. | High | M04-F02 |
| [04.08 Change detection](#feature-04-08) | Detect specification changes and unexpected response fields. | High | M04-F03 |
| [04.09 Schema discovery](#feature-04-09) | Infer candidate inputs and outputs from sample payloads. | High | M04-F01 |
| [04.10 Testing playground](#feature-04-10) | Test connection permissions and individual operations in isolation. | High | M04-F02 |
| [04.11 Standard CRUD actions](#feature-04-11) | Generate create, read, update and delete operations where supported. | Medium | M04-F01 |
| [04.12 Fallback suggestions](#feature-04-12) | Recommend compatible alternatives during provider downtime. | Medium | M04-F03 |
| [04.13 Usage analytics](#feature-04-13) | Break down operations, execution volume and estimated cost. | Medium | M04-F03 |
| [04.14 Private connectors](#feature-04-14) | Restrict internal integrations to approved workspaces. | High | M04-F02 |

## Individual feature flows

Each feature below expands its inventory row into a complete interaction. The parent journey links the feature to the module lifecycle.

<a id="feature-04-01"></a>

### Feature 04.01 — AI connector drafts

**Purpose and actors.** Help a connector developer turn unfamiliar API documentation into a reviewable operation draft with proposed endpoint, schemas and authentication slots.

**Entry and prerequisites.** Integrations > New > Generate from docs. User has connector-management permission, an authorized API reference and approved AI access.

**Priority and parent journey.** High. [M04-F01](#flow-m04-f01--discover-and-create-operation).

**User and system flow**

1. Paste or upload the API reference and select the needed business action. **System response.** Parse allowed source content, sanitize embedded secrets and scope AI generation to selected endpoints.
2. Inspect proposed methods, paths, parameters, auth scheme and input/output schema. **System response.** Validate against documented examples, identify unsupported constructs and mark inferred fields.
3. Correct the operation draft and define side-effect semantics. **System response.** Store explicit input requirements, response contract, authentication slots and operation metadata.
4. Open the operation in the testing playground. **System response.** Require a permitted test connection and keep the connector version unpublished until validation passes.

```mermaid
flowchart TD
    A["Provide API reference and desired operation"] --> B["Generate connector draft with source evidence"]
    B --> C{"Operation contract supported and reviewed?"}
    C -->|Yes| D["Open draft in isolated playground"]
    C -->|No| E["Highlight unresolved schema or auth details"]
```

**Edge cases and recovery**

- **Reference includes real API tokens or secret headers** Redact them on import and require separate connection credentials.
- **Documentation omits response schema or auth requirements** Mark inferred fields uncertain and request manual definition or authorized sample.
- **Model invents a path or unsupported operation** Flag mismatch against source evidence and require correction before draft test.

**Acceptance.** A reviewed connector draft references the selected documented API operation, has validated contract metadata and contains no imported credential values.

<a id="feature-04-02"></a>

### Feature 04.02 — Postman import

**Purpose and actors.** Convert selected Postman collection requests into editable reusable connector operations without retaining collection secrets or test-only scripts.

**Entry and prerequisites.** Integrations > Import > Postman collection. Supported JSON collection format and permission to import the API specification are required.

**Priority and parent journey.** High. [M04-F01](#flow-m04-f01--discover-and-create-operation).

**User and system flow**

1. Upload the collection and inspect imported folders and requests. **System response.** Parse supported format, extract methods, URL templates, headers, query/body schemas and variable placeholders without running scripts.
2. Select requests or folders to include in a connector draft. **System response.** Map each selected request to a proposed operation and report unsupported auth/scripts or unresolved collection variables.
3. Review operation definitions and replace environment values with typed inputs or credential slots. **System response.** Sanitize imported secrets and validate paths, schemes and response examples.
4. Save draft and test individual operations. **System response.** Preserve source-request reference and open the playground with separate authorized connection.

```mermaid
flowchart TD
    A["Upload Postman collection JSON"] --> B["Select requests and map collection variables"]
    B --> C{"Selected request definitions safe and supported?"}
    C -->|Yes| D["Create reviewed operation drafts"]
    C -->|No| E["Show skipped scripts or missing variable setup"]
```

**Edge cases and recovery**

- **Collection contains pre-request script or dynamic executable code** Do not execute it; flag behavior for manual supported configuration.
- **Environment variables contain sensitive data** Convert them to protected credential references or redacted placeholders rather than imported defaults.
- **Multiple folders define identically named requests** Disambiguate names and preserve original request references.

**Acceptance.** A selected GET/POST collection request becomes a reusable editable operation with normalized variable inputs; scripts and secrets are excluded.

<a id="feature-04-03"></a>

### Feature 04.03 — OpenAPI import

**Purpose and actors.** Translate a Swagger/OpenAPI specification into operation definitions and typed input forms that remain traceable to their source paths and methods.

**Entry and prerequisites.** Integrations > Import > OpenAPI. Supported version, authorized source and safe document size/format are prerequisites.

**Priority and parent journey.** High. [M04-F01](#flow-m04-f01--discover-and-create-operation).

**User and system flow**

1. Upload spec or approved reference URL and inspect discovered paths, methods and operation IDs. **System response.** Parse schema without executing provider calls, resolve permitted references and identify supported security schemes.
2. Select operations and review generated parameter/body input forms and outputs. **System response.** Create typed slots from required/optional fields, enums and schema definitions while retaining source operation reference.
3. Resolve conflicting operation IDs, unsupported schema combinations or missing authentication metadata. **System response.** Report parser warnings and require explicit edits to an otherwise invalid draft.
4. Save selected operation drafts and test them. **System response.** Store source spec revision/hash and connector draft without activating it.

```mermaid
flowchart TD
    A["Import Swagger or OpenAPI source"] --> B["Generate operations and typed input schema"]
    B --> C{"References and operation contracts valid?"}
    C -->|Yes| D["Save selected connector drafts"]
    C -->|No| E["Report unresolved refs or unsupported schema"]
```

**Edge cases and recovery**

- **External schema references target an unapproved network location** Do not retrieve them automatically; mark unresolved reference for an authorized upload.
- **Two APIs reuse an operation ID** Generate stable unique internal operation IDs tied to paths/methods and ask for clear display names.
- **A schema uses unsupported mixed discriminator or polymorphic structures** Flag the relevant request/response fields and require explicit supported definition.

**Acceptance.** An imported path/method generates a validated operation and typed form, preserves its source version and exposes unresolved references.

<a id="feature-04-04"></a>

### Feature 04.04 — cURL conversion

**Purpose and actors.** Create one reusable connector action from a user-supplied cURL request by extracting its declared method, destination, parameters, headers and body.

**Entry and prerequisites.** Integrations > New operation > Paste cURL. User is permitted to create operations; input is inert text and must not execute as a shell command.

**Priority and parent journey.** High. [M04-F01](#flow-m04-f01--discover-and-create-operation).

**User and system flow**

1. Paste a cURL example and inspect parsed request components. **System response.** Parse only supported cURL flags with safe tokenization, without invoking shell or making network requests.
2. Replace hard-coded data and sensitive header values with typed inputs or credential references. **System response.** Detect embedded tokens/passwords and require protected references instead of saved literal secrets.
3. Review method, target endpoint, content type and operation name. **System response.** Validate scheme, host policy, parameters and request schema before storing.
4. Save the draft operation and choose isolated Test. **System response.** Persist normalized operation definition and require a permitted connection only at test execution.

```mermaid
flowchart TD
    A["Paste inert cURL request"] --> B["Parse method path parameters and headers"]
    B --> C{"Request syntax safe and valid?"}
    C -->|Yes| D["Save reusable draft with input slots"]
    C -->|No| E["Show unsupported flags or invalid host"]
```

**Edge cases and recovery**

- **Command includes pipes, substitutions or file reads** Reject executable constructs and report unsupported input, never execute pasted command.
- **Example header contains a real bearer token** Mask the value immediately and require a credential slot.
- **Request supplies an unsupported content format or multiple commands** Explain exactly which component cannot be converted and require a single supported request.

**Acceptance.** Pasting an allowed cURL example creates a normalized editable operation without making any network request or storing its token literals.

<a id="feature-04-05"></a>

### Feature 04.05 — Visual designer

**Purpose and actors.** Enable connector developers to define HTTP requests directly in forms, with validation of endpoint, request fields, response contract and authentication.

**Entry and prerequisites.** Integrations > connector draft > Add operation > Designer. User has edit grant and destination host/auth policy.

**Priority and parent journey.** High. [M04-F01](#flow-m04-f01--discover-and-create-operation).

**User and system flow**

1. Enter operation name, method and allowed base URL/path. **System response.** Validate endpoint format, allowed hosts, side-effect classification and unique operation identifier.
2. Configure typed path/query/body fields, headers and authentication slots. **System response.** Validate required fields and type definitions, and segregate secrets into connection references.
3. Define expected response structure and relevant status handling. **System response.** Validate output schema and map recoverable/nonrecoverable response classes.
4. Preview normalized request with redacted credentials and open Test playground. **System response.** Persist draft configuration and require successful test before it becomes installable.

```mermaid
flowchart TD
    A["Define method and authorized endpoint"] --> B["Configure inputs auth and output contract"]
    B --> C{"Request and operation definition valid?"}
    C -->|Yes| D["Save draft and open playground"]
    C -->|No| E["Highlight invalid field or endpoint"]
```

**Edge cases and recovery**

- **Path template contains an undefined placeholder** Attach an error to the missing parameter definition and block test.
- **Required sensitive header is configured as a literal** Reject the literal or require credential binding instead.
- **Host is outside permitted connector network policy** Reject endpoint use and explain approved host requirements without sending request.

**Acceptance.** A corrected designer form saves a typed operation and previews its request safely without exposing secrets or invoking unapproved destinations.

<a id="feature-04-06"></a>

### Feature 04.06 — Health monitoring

**Purpose and actors.** Provide an operations view of connector availability, latency and failure rates, allowing authorized users to identify degraded deployments and relevant errors.

**Entry and prerequisites.** Integrations > installed connector > Health. At least one permitted health check or retained operation observation exists for the selected account/version.

**Priority and parent journey.** High. [M04-F03](#flow-m04-f03--monitor-and-manage-lifecycle).

**User and system flow**

1. Open health overview and choose connector/account and observation range. **System response.** Retrieve only scoped monitoring data for that account and distinguish synthetic health checks from real operation outcomes.
2. Inspect availability, response time trends and failure counts. **System response.** Calculate observed rates against eligible request denominators and display last observation, confidence and stale-data state.
3. Select an affected operation or failure class. **System response.** Open redacted health event details and linked authorized run evidence.
4. Refresh or execute an allowed non-effectful test. **System response.** Use a configured safe health probe, persist observation result and update status.

```mermaid
flowchart TD
    A["Open installed connector health page"] --> B["Aggregate permitted recent observations"]
    B --> C{"Health status degraded?"}
    C -->|Yes| D["Display affected operations and evidence"]
    C -->|No| E["Show healthy or unknown based on evidence"]
```

**Edge cases and recovery**

- **Connector has no recent eligible observations** Display Unknown/stale status rather than treating missing data as healthy.
- **A write operation was configured as a probe** Disallow automatic destructive/effectful testing and require a safe health endpoint.
- **Multiple workspace accounts use same provider but only one is failing** Scope health to the affected account/version and avoid declaring a blanket provider outage.

**Acceptance.** The health view moves from healthy to degraded based on real scoped observations, shows evidence and never runs a live destructive action as a probe.

<a id="feature-04-07"></a>

### Feature 04.07 — Connector versions

**Purpose and actors.** Maintain immutable connector operation versions and allow users to upgrade consuming workflows consciously after reviewing contract changes.

**Entry and prerequisites.** Integration > Connector > Versions or Editor > bound operation version. A published connector version exists and actor has appropriate release/edit grant.

**Priority and parent journey.** High. [M04-F02](#flow-m04-f02--test,-install-and-bind).

**User and system flow**

1. Create connector draft from current version and revise operation fields. **System response.** Preserve prior immutable version and calculate manifest/schema differences.
2. Test changed operation and publish an approved new version. **System response.** Freeze operation definitions, expose the new version in authorized catalog and retain earlier usable versions.
3. Inspect a workflow's pinned connector version and available upgrade. **System response.** Show compatibility change, required bindings and affected mappings without replacing existing version.
4. Choose and validate upgrade for a new workflow draft. **System response.** Pin the new connector version only in accepted draft revision and require normal simulation/release.

```mermaid
flowchart TD
    A["Open connector version history"] --> B["Compare tested new operation contract"]
    B --> C{"Consumer upgrade compatible and approved?"}
    C -->|Yes| D["Pin new version in editable workflow"]
    C -->|No| E["Keep existing pinned operation"]
```

**Edge cases and recovery**

- **A newer version breaks a required field or response mapping** Mark incompatible upgrade and require explicit migration before publication.
- **An older version is revoked for a critical reason** Block affected deployments or operations according to policy, showing required remediation without silent upgrade.
- **A live run started before upgrade** Continue against its pinned connector contract, not the latest catalog definition.

**Acceptance.** Publishing connector v2 does not mutate workflows or active runs pinned to v1, and upgrades are reviewed and validated.

<a id="feature-04-08"></a>

### Feature 04.08 — Change detection

**Purpose and actors.** Identify documented specification revisions or observed response-shape drift that could affect active connector consumers.

**Entry and prerequisites.** Integration > connector version > Change monitoring. A stored baseline specification or schema and permitted observation evidence are available.

**Priority and parent journey.** High. [M04-F03](#flow-m04-f03--monitor-and-manage-lifecycle).

**User and system flow**

1. Enable change detection and choose baseline spec revision or output contract. **System response.** Record comparison baseline, safe source reference and relevant operation scope.
2. Inspect detected new schema fields, removals or type changes. **System response.** Normalize contract diff, classify compatible versus breaking changes and show observation/source date.
3. Open impacted workflow consumers and review migration proposal. **System response.** Find pinned operation usages within authorized scope and link exact potentially affected mappings.
4. Accept a reviewed connector draft update or dismiss an informational change. **System response.** Retain observation history, create new version draft when requested and never modify existing released schema directly.

```mermaid
flowchart TD
    A["Collect new authorized contract observation"] --> B["Compare against pinned baseline schema"]
    B --> C{"Potentially breaking change detected?"}
    C -->|Yes| D["Open impact list and migration draft"]
    C -->|No| E["Record compatible informational change"]
```

**Edge cases and recovery**

- **An optional response field appears unexpectedly** Treat additive optional field as observation unless it actually breaks validation assumptions.
- **Provider returns an HTML error page instead of expected JSON** Classify it as an error response, not a canonical new output schema.
- **Spec access is unavailable during check** Mark monitoring stale and preserve existing baseline; do not claim no change.

**Acceptance.** A removed/retitled output field triggers a version-specific impact warning for relevant workflow mappings without silently editing consumers.

<a id="feature-04-09"></a>

### Feature 04.09 — Schema discovery

**Purpose and actors.** Derive candidate request and response schemas from authorized sample payloads and let connector developers review uncertain types or optionality.

**Entry and prerequisites.** Designer > Schema discovery > Import sample. Safe redacted sample payload in supported format is available.

**Priority and parent journey.** High. [M04-F01](#flow-m04-f01--discover-and-create-operation).

**User and system flow**

1. Paste or upload one or more representative request/response samples. **System response.** Parse structural paths and infer potential field types without retaining prohibited values.
2. Inspect discovered fields, observed types, nested shapes and inferred requirements. **System response.** Differentiate observed evidence from guessed optionality, and mark conflicting/nondeterministic types.
3. Revise schema to confirm required fields, nullable values and supported unions. **System response.** Validate declared types and show samples that fail those declarations.
4. Accept inferred schema for the connector draft and retest. **System response.** Save reviewed input/output contract with sample evidence and keep published versions immutable.

```mermaid
flowchart TD
    A["Provide representative samples"] --> B["Infer candidate field shapes and types"]
    B --> C{"Developer confirmed consistent schema?"}
    C -->|Yes| D["Apply reviewed schema to draft"]
    C -->|No| E["Highlight conflicting types or unknown requiredness"]
```

**Edge cases and recovery**

- **Single sample lacks optional fields** Avoid declaring all unobserved fields nonexistent; require review to determine requiredness.
- **Same field appears as number and string** Expose variants and request explicit conversion or supported union mapping.
- **Sample contains customer secrets or personally identifying values** Derive permitted metadata/types, redact or discard protected raw content.

**Acceptance.** Schema discovery proposes typed field shapes from multiple samples and requires user review of uncertainty before changing the connector draft.

<a id="feature-04-10"></a>

### Feature 04.10 — Testing playground

**Purpose and actors.** Let developers test connection permissions and individual connector operations in isolation before installing or using them in workflows.

**Entry and prerequisites.** Connector draft/version > Testing playground. A compatible authorized test connection, test inputs and allowed target are required.

**Priority and parent journey.** High. [M04-F02](#flow-m04-f02--test,-install-and-bind).

**User and system flow**

1. Select operation and explicitly permitted test account/environment. **System response.** Check connection grant, operation contract and test target policy, then load test input form.
2. Enter sample values and inspect the redacted request, indicating expected side effect. **System response.** Validate inputs and display destination and whether any real external effect could occur.
3. Run the allowed mock or individually confirmed live test. **System response.** Dispatch through execution provider controls, record timing/status and scope redacted response.
4. Review output schema validation and test evidence. **System response.** Mark successful test against exact operation/version and account configuration; retain failure for correction.

```mermaid
flowchart TD
    A["Select permitted operation test environment"] --> B["Validate inputs grant and effect scope"]
    B --> C{"Test authorized and contract valid?"}
    C -->|Yes| D["Dispatch isolated test and record evidence"]
    C -->|No| E["Show required setup or unsafe test warning"]
```

**Edge cases and recovery**

- **Test uses a write/delete action on a real account** Default to safe mock/test environment; require explicit allowed live test confirmation before dispatch.
- **Credential permission fails at provider** Display redacted error and missing scope, direct user to credential repair.
- **Response does not match declared schema** Mark operation test failed and show expected versus observed fields without auto-changing the contract.

**Acceptance.** The playground tests the selected operation with safe scoped inputs, preserves redacted evidence and records schema/permission failures before connector publication.

<a id="feature-04-11"></a>

### Feature 04.11 — Standard CRUD actions

**Purpose and actors.** Create a set of individually validated create/read/update/delete operations for resources where an API supports those actions.

**Entry and prerequisites.** Connector draft > Generate CRUD actions. Authorized API documentation or reviewed resource endpoints and schema are available.

**Priority and parent journey.** Medium. [M04-F01](#flow-m04-f01--discover-and-create-operation).

**User and system flow**

1. Choose the resource and inspect supported CRUD paths/methods. **System response.** Map operation capabilities to actual documented endpoints and flag unsupported actions.
2. Review generated create, get/list, update and delete definitions independently. **System response.** Produce typed record IDs, payload schemas, response handling, pagination where applicable and side-effect classes.
3. Select which supported actions to include and edit field details. **System response.** Validate each operation separately and require explicit visibility of destructive actions and credential scopes.
4. Save generated actions and test selected operations in playground. **System response.** Store distinct operation IDs and prevent inactive or failing definitions from release.

```mermaid
flowchart TD
    A["Choose documented resource endpoints"] --> B["Generate individual CRUD definitions"]
    B --> C{"Action actually supported and approved?"}
    C -->|Yes| D["Add validated operation draft"]
    C -->|No| E["Omit unsupported or unsafe action"]
```

**Edge cases and recovery**

- **Provider supports create/read but no delete method** Do not fabricate delete; explicitly show unsupported operation.
- **Update requires a concurrency token or partial update semantics** Expose required input and rule so generated action cannot unintentionally overwrite newer record.
- **A generated delete method may irreversibly remove data** Mark destructive effect and require the appropriate test/release policy.

**Acceptance.** Each generated CRUD action corresponds to a documented supported endpoint; missing or risky actions remain omitted or explicitly controlled.

<a id="feature-04-12"></a>

### Feature 04.12 — Fallback suggestions

**Purpose and actors.** Present compatible provider or connector alternatives for degraded integrations and let builders inspect feasibility rather than automatically switch deployed workflows.

**Entry and prerequisites.** Integration > Health alert > Suggested alternatives. There is an affected operation, observed provider issue and permitted registry access.

**Priority and parent journey.** Medium. [M04-F03](#flow-m04-f03--monitor-and-manage-lifecycle).

**User and system flow**

1. Open the degraded operation's fallback suggestions. **System response.** Use its declared input/output contract, effect semantics and known provider issue to search alternative operations.
2. Compare alternative connector coverage, account requirements, mapping changes and price or health evidence. **System response.** Rank compatible authorized options and disclose unknown costs or unsupported differences.
3. Choose an alternative to inspect as a draft change or explicit engine fallback policy. **System response.** Generate a reviewable graph/connector mapping proposal and validate new credential requirements.
4. Test selected fallback and request required approval. **System response.** Hand off approved policy to Module 02; retain the original deployed version until the change passes release.

```mermaid
flowchart TD
    A["Open degraded operation suggestions"] --> B["Compare compatible alternate contracts"]
    B --> C{"Alternative equivalent and permitted?"}
    C -->|Yes| D["Propose tested fallback or draft change"]
    C -->|No| E["Show gaps and retain existing operation"]
```

**Edge cases and recovery**

- **Primary request may already have committed an unknown write** Warn that alternative dispatch needs reconciliation; suggestions alone cannot start a second effect.
- **No compatible alternate exists** Show the unavailable capability and manual recovery or wait options instead of suggesting a merely similar app.
- **Alternate connector has no eligible connection grant** Mark setup blocked and direct to authorized credential binding.

**Acceptance.** Suggestions are traceable to the degraded operation and actual alternatives; accepting one creates a reviewed testable change rather than rewriting a running workflow.

<a id="feature-04-13"></a>

### Feature 04.13 — Usage analytics

**Purpose and actors.** Help connector administrators understand operation usage, execution volume and attributable estimated or actual provider cost within their workspace.

**Entry and prerequisites.** Integrations > connector version > Usage. Retained authorized operation attempt/effect and metering records are available.

**Priority and parent journey.** Medium. [M04-F03](#flow-m04-f03--monitor-and-manage-lifecycle).

**User and system flow**

1. Choose connector, operation, date range and account filters. **System response.** Retrieve scoped usage facts and distinguish logical effects from retry attempts and test calls.
2. Inspect call volumes, outcomes and estimated/actual cost summaries. **System response.** Aggregate denominators and currency units accurately, identifying unknown price data and recorded estimates.
3. Drill from a chart cell into permitted linked runs or operations. **System response.** Preserve filters and show exact contributing attempts, effects and billing identities with redacted detail.
4. Export or compare usage by version/account. **System response.** Produce scoped result, retain query assumptions and prevent duplicate accounting for the same logical charge.

```mermaid
flowchart TD
    A["Select connector usage range"] --> B["Aggregate operations attempts and charges"]
    B --> C{"Cost and observation data complete?"}
    C -->|Yes| D["Show scoped volume and reconciled cost"]
    C -->|No| E["Mark incomplete usage or unknown price"]
```

**Edge cases and recovery**

- **Retries represent several attempts for one business effect** Expose both attempt and logical-effect counts and avoid duplicate metering for identical charge identity.
- **Pricing differs by region/account/currency or period** Keep units and rate assumptions explicit; do not sum incompatible currencies as one exact total.
- **A provider lacks billing confirmation** Use clearly labeled estimate or unknown rather than claiming a settled charge.

**Acceptance.** Usage analytics can reconcile operation counts to actual run evidence and differentiate measured charge, estimated charge, retries and missing data.

<a id="feature-04-14"></a>

### Feature 04.14 — Private connectors

**Purpose and actors.** Allow private connector owners to restrict internal operation visibility, installation and use to approved workspace scopes.

**Entry and prerequisites.** Integrations > Private connector > Access and installation. User requires connector administration or installation permission in target workspace.

**Priority and parent journey.** High. [M04-F02](#flow-m04-f02--test,-install-and-bind).

**User and system flow**

1. Create or mark a connector version private and select approved workspace scope. **System response.** Persist explicit access rules and exclude private connector metadata from other catalog results.
2. Share installation reference or approve requested installation. **System response.** Authorize target workspace, version and capability before its package metadata becomes accessible.
3. Install private pinned version and bind the consuming workflow's permitted connection. **System response.** Check operation and workspace grants at installation and request time, never copying credential values across scopes.
4. Change access or revoke an installation. **System response.** Update permitted future usage and apply revocation policy to affected deployments, showing remediation and preserving auditable prior records.

```mermaid
flowchart TD
    A["Create private connector access scope"] --> B["Request workspace installation grant"]
    B --> C{"Workspace and actor authorized?"}
    C -->|Yes| D["Install pinned version and bind account"]
    C -->|No| E["Deny without exposing private contract"]
```

**Edge cases and recovery**

- **User in another workspace guesses a private connector ID** Return denied/non-disclosing response and exclude its manifest from catalog/search.
- **Grant is revoked while a workflow is deployed** Mark affected operation unavailable for new execution or apply explicit policy; keep historical evidence.
- **Approved workspace lacks allowed provider credentials** Allow only metadata/install access, requiring its own eligible credential before test or runtime.

**Acceptance.** Only approved workspace users can discover and invoke the private connector version, with isolated credential binding and auditable revocation.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M04-F01 — Discover and create operation

![Functional flow diagram and primary screen wireframe for Discover and create operation](../assets/m04-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Catalog | Find app or import OpenAPI/Postman/cURL. | Search available versions; parse definitions without invoking URLs or retaining embedded secrets. |
| 2. Import wizard | Select endpoints and review AI suggestions. | Normalize auth, method, parameters and response; mark unsupported constructs. |
| 3. Operation editor | Edit fields and infer schema from sample, choose standard CRUD action. | Validate operation contract and mark uncertain fields or hazardous operations. |
| 4. Editor | Save private draft. | Persist manifest and operation IDs; hand off to playground. |

### Error and alternate path

- **Condition:** Malformed spec or sensitive header.
- **Recovery:** Identify file/operation issue and strip secrets; keep private draft pending.

**Acceptance check.** CRM OpenAPI becomes typed private draft without network calls during import.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/connectors | List connectors |
| GET /v1/workspaces/{workspace_id}/node-types | List node types |
| GET /v1/workspaces/{workspace_id}/connector-drafts | List connector drafts |
| POST /v1/workspaces/{workspace_id}/connector-drafts | Create connector draft |
| PATCH /v1/workspaces/{workspace_id}/connector-drafts/{id} | Update connector draft |
| GET /v1/workspaces/{workspace_id}/connector-versions | List connector versions |

**Related target entities:** connectors, node_types, connector_drafts, connector_versions.

**Feature groups covered** — 04.01, 04.02, 04.03, 04.04, 04.05, 04.09, 04.11.

## Flow M04-F02 — Test, install and bind

![Functional flow diagram and primary screen wireframe for Test, install and bind](../assets/m04-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Playground | Select test credential/fixture and test sample request. | Validate authorized destination and arguments; record redacted response and schema issues. |
| 2. Install confirmation | Review version, permissions and test outcome. | Create scoped installation pinned to approved version. |
| 3. Inspector | Add node, map arguments and bind environment credential. | Check schema and grant; store connection reference and version dependency. |
| 4. Inspector | Simulate and publish if valid. | Expose mock/test result; hand off to review and deployment. |

### Error and alternate path

- **Condition:** Expired credential, response violation or missing install grant.
- **Recovery:** Keep pending and route to credential setup or revised draft.

**Acceptance check.** Installed connector appears in catalog; missing grant blocks publication.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/connector-versions | List connector versions |
| GET /v1/workspaces/{workspace_id}/connector-installs | List connector installs |
| POST /v1/workspaces/{workspace_id}/connector-installs | Create connector install |
| PATCH /v1/workspaces/{workspace_id}/connector-installs/{id} | Update connector install |
| GET /v1/workspaces/{workspace_id}/node-types | List node types |
| GET /v1/workspaces/{workspace_id}/node-bindings | List node bindings |
| GET /v1/workspaces/{workspace_id}/connections | List connections |
| POST /v1/workspaces/{workspace_id}/connections | Create connection |
| PATCH /v1/workspaces/{workspace_id}/connections/{id} | Update connection |

**Related target entities:** connector_versions, connector_installs, node_types, node_bindings, connections.

**Feature groups covered** — 04.07, 04.10, 04.14.

## Flow M04-F03 — Monitor and manage lifecycle

![Functional flow diagram and primary screen wireframe for Monitor and manage lifecycle](../assets/m04-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Health | Inspect degraded provider or installed version. | Aggregate last success, rate limits, auth and failures with timestamps. |
| 2. Version diff | Review schema change and fallback. | Compare pinned contracts, affected mappings and allowed alternatives. |
| 3. Version diff | Test compatible update/fallback. | Run fixtures with environment credentials; maintain existing pin. |
| 4. Usage detail | Approve migration or deactivate affected deployment. | Apply update in new draft, record incident and meter calls. |

### Error and alternate path

- **Condition:** Breaking change has no compatible migration.
- **Recovery:** Preserve old pin where available; explain blocked nodes and manual remediation.

**Acceptance check.** Schema change identifies affected workflows and requires compatibility review before migration.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/connectors | List connectors |
| GET /v1/workspaces/{workspace_id}/connector-versions | List connector versions |
| GET /v1/workspaces/{workspace_id}/connector-installs | List connector installs |
| POST /v1/workspaces/{workspace_id}/connector-installs | Create connector install |
| PATCH /v1/workspaces/{workspace_id}/connector-installs/{id} | Update connector install |
| GET /v1/workspaces/{workspace_id}/incidents | List incidents |
| POST /v1/workspaces/{workspace_id}/incidents | Create incident |
| PATCH /v1/workspaces/{workspace_id}/incidents/{id} | Update incident |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |

**Related target entities:** connectors, connector_versions, connector_installs, incidents, usage_ledger.

**Feature groups covered** — 04.06, 04.08, 04.12, 04.13.

## Rules, state and acceptance

- Connector packages contain metadata, not raw secrets. Tests use authorized test connections and outbound restrictions.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M04-F01 — CRM OpenAPI becomes typed private draft without network calls during import.
- [ ] M04-F02 — Installed connector appears in catalog; missing grant blocks publication.
- [ ] M04-F03 — Schema change identifies affected workflows and requires compatibility review before migration.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 7](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 06 Connector registry & SDK, 07 Connections & secrets, 10 Steps, retries & incidents, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
