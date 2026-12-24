# 07. Workflow templates & library

**Planned release:** R2  |  **Module priority:** High  |  **Feature groups:** 11

Package connected workflows so a business can install an entire process with guided setup and a realistic cost estimate.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Builder, owner, author, reviewer |
| Entry point | Workspace > Templates / Editor > Save as template |
| Prerequisites | Target project, registry and test data |
| Lifecycle | Discover → Preview → Configure → Installed draft → Tested → Published |
| Relevant sprint tasks | 5.1,5.9,4.11 |
| Current repository baseline | One sample workflow only. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [04. Integration management](./04-integration-management.md), [06. Credentials & security](./06-credentials-security.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md), [19. Automation marketplace](./19-automation-marketplace.md), [27. Industry automation solutions](./27-industry-automation-solutions.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

A builder opens the Templates area, selects an industry or searches the library, then reviews a template detail, performance observations and an estimated cost. The compatibility check and sample demo occur before installation. If the workspace already has a similar workflow, the builder chooses to inspect or deliberately install a separate copy. Setup resolves credential mappings, required values and bundle dependencies, with optional AI customization reviewed as a draft change. The result is an installed draft that the builder validates and tests before publication. Authors and reviewers can maintain a private library and review future versions without silently overwriting local designs. The module hands off installed workflows to the editor and simulation lab.

```mermaid
flowchart TD
    A["Open template catalog and filter by industry"] --> B["Preview details, observations, cost and sample demo"]
    B --> C{"Connector, plan and grant compatibility?"}
    C -->|Yes| D["Check existing workflow similarity"]
    C -->|No| E["Resolve missing prerequisites"]
    E --> B
    D --> F["Customize and complete single or bundle setup"]
    F --> G{"Setup and draft tests pass?"}
    G -->|Yes| H["Hand installed draft to editor and publish when approved"]
    G -->|No| F
    H --> I["Review version notices or curate private templates"]
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [07.01 Industry templates](#feature-07-01) | Offer starting points for healthcare, education, property and other sectors. | High | M07-F01 |
| [07.02 AI customization](#feature-07-02) | Adapt branches, fields and messages to the customer’s process. | High | M07-F02 |
| [07.03 Setup wizard](#feature-07-03) | Walk through credentials, required fields and unresolved dependencies. | High | M07-F02 |
| [07.04 Live demo](#feature-07-04) | Run sample records through a template before installation. | High | M07-F01 |
| [07.05 Compatibility checks](#feature-07-05) | Verify integrations, account privileges and plan access. | High | M07-F01 |
| [07.06 Performance statistics](#feature-07-06) | Show setup completion and execution success rates with sample sizes. | Medium | M07-F01 |
| [07.07 Version notices](#feature-07-07) | Notify users of improvements and show changes before upgrading. | Medium | M07-F03 |
| [07.08 Template bundles](#feature-07-08) | Install connected workflows with shared settings and dependencies. | High | M07-F02 |
| [07.09 Private library](#feature-07-09) | Curate approved templates for internal use. | High | M07-F03 |
| [07.10 Duplicate detection](#feature-07-10) | Identify similar workflows already present in the workspace. | Medium | M07-F01 |
| [07.11 Cost estimate](#feature-07-11) | Forecast monthly operating cost using expected run volume. | High | M07-F01 |

## Individual feature flows

Each feature has a dedicated specification and decision flow. The identifiers preserve the product strategy inventory and connect to the grouped parent journeys above.

<a id="feature-07-01"></a>

### Feature 07.01 — Industry templates

**Purpose.** Offer starting points for healthcare, education, property and other sectors.

**Actor and entry.** Builder opens Workspace > Templates, then selects an industry or problem category in Browse.

**Prerequisites.** A target workspace/project exists and the template catalog has approved versions visible to this actor.

**User and system flow**

1. Choose an industry such as healthcare, education or property and use search or category filters. The catalog returns only accessible templates labeled with their version, purpose and target prerequisites.
2. Open a template detail. The UI displays an example workflow, intended business outcome and the connectors and inputs required to adapt it, without implying that example data is live.
3. Inspect preview, cost and compatibility if needed. The service evaluates the current workspace's registry and requirements before offering Configure.
4. Select Use template, or return to results. A setup session is initialized for the chosen template version and target project.

```mermaid
flowchart TD
    A["Browse by industry"] --> B["Open approved template preview"]
    B --> C{"Template visible and suitable?"}
    C -->|Yes| D["Begin setup for selected version"]
    C -->|No| E["Show prerequisite or availability reason"]
    E --> F["Refine filters or choose another template"]
```

**Edge cases and recovery**

- No matching industry templates: show the actual empty result and clear-filter or browse-other-categories actions.
- Template unpublished while preview is open: disable new installation of that version and refresh an approved replacement option, preserving the preview state if allowed.
- Industry-specific input contains personal information: reject preloaded real-customer data in examples and offer synthetic fixtures.

**Acceptance criteria.** Selecting a visible industry template opens its exact version preview and starts a configuration session in the chosen project without creating a published workflow.

**Related parent journey.** M07-F01. Priority High.

<a id="feature-07-02"></a>

### Feature 07.02 — AI customization

**Purpose.** Adapt branches, fields and messages to the customer’s process.

**Actor and entry.** Builder opens template setup or installed draft > Customize with AI.

**Prerequisites.** A selected template version, eligible model capability, data policy, and explicit builder request to customize are available.

**User and system flow**

1. Enter process goals, required branches, field names and desired message language. The UI previews the instructions and the template details approved for model use.
2. Generate a proposed change. The service constrains output to the supported graph schema and registered nodes, then renders a diff from the template draft.
3. Review changed branches, fields and messages, inspect warnings and accept or edit individual proposed changes. The system keeps the base template and proposed draft separately.
4. Apply the accepted changes to a draft. Validate schemas, run sample tests through the supported simulation path, and show unresolved items before publication.

```mermaid
flowchart TD
    A["Describe customization goal"] --> B["Generate schema-constrained draft diff"]
    B --> C{"Proposal valid and accepted?"}
    C -->|Yes| D["Apply approved changes to draft and test"]
    C -->|No| E["Preserve base and show rejected or invalid changes"]
    E --> F["Edit prompt or repair draft manually"]
```

**Edge cases and recovery**

- Generated graph includes unavailable connector or altered privileged operation: reject invalid nodes, display proposed prerequisites and require explicit correction.
- Provider or model budget is unavailable: preserve manually configured template and show retry or manual editing actions.
- Template version changes while generating: compare against the pinned original version and require a fresh diff before applying to another revision.

**Acceptance criteria.** Accepted AI changes affect only the user's draft, produce visible differences for branches/fields/messages, and never publish without validation and explicit user action.

**Related parent journey.** M07-F02. Priority High.

<a id="feature-07-03"></a>

### Feature 07.03 — Setup wizard

**Purpose.** Walk through credentials, required fields and unresolved dependencies.

**Actor and entry.** Builder selects Use template and opens the staged Setup wizard.

**Prerequisites.** The selected template version defines required connectors, fields, defaults and dependency references for the target project.

**User and system flow**

1. Open the wizard and inspect steps for workspace, credentials, inputs and dependencies. The backend derives a requirement checklist from the pinned manifest.
2. Choose or authorize existing connections for each required operation and environment. The service verifies effective access and stores references in the setup session rather than copying secrets.
3. Enter required business inputs and resolve linked workflows or unsupported settings. Validate values against target field schemas and present actionable unresolved issues next to their step.
4. Review the summary and choose Install draft. The service verifies all mandatory requirements again, creates one draft or a recoverable staged installation, and navigates to the editor.

```mermaid
flowchart TD
    A["Open template setup wizard"] --> B["Resolve credentials, inputs and dependencies"]
    B --> C{"Required checklist complete and valid?"}
    C -->|Yes| D["Install draft in target project"]
    C -->|No| E["Keep setup incomplete and highlight exact step"]
    E --> F["Correct inputs or request access"]
```

**Edge cases and recovery**

- Connection test fails during setup: mark the credential step blocked, retain other completed inputs and provide Reconnect or Change connection.
- Builder leaves halfway through: resume an authorized saved setup session against the same template revision, showing revalidation status.
- Required dependency is no longer available: prevent completing the checklist until a compatible replacement or permitted omission is chosen.

**Acceptance criteria.** The final install action is blocked while any mandatory field or dependency is unresolved, and successful setup creates exactly one draft using selected references.

**Related parent journey.** M07-F02. Priority High.

<a id="feature-07-04"></a>

### Feature 07.04 — Live demo

**Purpose.** Run sample records through a template before installation.

**Actor and entry.** Builder opens a template detail > Try demo before installation.

**Prerequisites.** A safe demonstration definition and synthetic fixture data exist; the demo can run in an isolated simulation mode.

**User and system flow**

1. Choose a sample scenario or enter allowed non-sensitive sample values. The UI shows the fixture payload and the expected output/branches where defined.
2. Select Run demo. The runtime executes the selected version using allowed mock or synthetic resources and records scenario-specific outcomes and timings.
3. Review step results, branch decisions and expected business result on the demo timeline. The UI identifies mocked operations and failed validations.
4. Try another sample or choose Use template. The demo results are available as preview context, while any installation is a separate, explicit setup action.

```mermaid
flowchart TD
    A["Open isolated demo"] --> B["Execute sample fixture against pinned version"]
    B --> C{"Demo completes expected checks?"}
    C -->|Yes| D["Display results and offer setup"]
    C -->|No| E["Show failed step and sample warning"]
    E --> F["Retry safe sample or choose another template"]
```

**Edge cases and recovery**

- Template lacks a supported mock for an external side effect: disable that step or demo and report its unsupported simulation state.
- Sample contains sensitive customer details: apply sample data policy and ask for synthetic input if prohibited.
- Demo times out: show incomplete status and allow bounded retry without creating an installation or external action.

**Acceptance criteria.** Running an approved fixture shows each simulated branch/result from the template and leaves the target workspace without a newly installed or published workflow.

**Related parent journey.** M07-F01. Priority High.

<a id="feature-07-05"></a>

### Feature 07.05 — Compatibility checks

**Purpose.** Verify integrations, account privileges and plan access.

**Actor and entry.** Builder opens template detail > Compatibility or the setup wizard's prerequisite check.

**Prerequisites.** Registry operations, plan entitlement observations, available connections and relevant workspace policy are known.

**User and system flow**

1. Request compatibility check for a target project/environment. The service inspects manifest requirements against connector and node versions, account privileges and plan features.
2. Review each requirement marked ready, action needed, unsupported or unknown. The UI shows a reason and the exact remedial location where permitted.
3. Select an available remediation such as Authorize provider, Request permission, Choose compatible version or Review plan. The check is rerun against the latest observations.
4. Continue setup if mandatory checks pass. The service rechecks critical capabilities when creating the installed draft and does not treat old results as proof of runtime credentials.

```mermaid
flowchart TD
    A["Run target compatibility check"] --> B["Compare integrations, grants and plan"]
    B --> C{"All mandatory requirements satisfied?"}
    C -->|Yes| D["Allow configuration and show remaining optional items"]
    C -->|No| E["Show unmet or unknown prerequisite"]
    E --> F["Resolve requirement and rerun check"]
```

**Edge cases and recovery**

- Connector version is no longer available: flag incompatibility and show tested replacement versions where known rather than silently substituting.
- Account exists but lacks required scope: mark permission missing and direct to authorized consent/approval.
- Entitlement service is unavailable: mark unknown and avoid enabling paid-restricted actions until verified.

**Acceptance criteria.** A template requiring an unavailable connector or unauthorized operation identifies the specific prerequisite and cannot complete installation until resolved or a valid alternative is selected.

**Related parent journey.** M07-F01. Priority High.

<a id="feature-07-06"></a>

### Feature 07.06 — Performance statistics

**Purpose.** Show setup completion and execution success rates with sample sizes.

**Actor and entry.** Builder or template reviewer opens Template detail > Performance statistics to evaluate an approved version before installation.

**Prerequisites.** Permitted setup and execution observations have identifiable template/version associations and reporting windows.

**User and system flow**

1. Open the statistics tab and choose a reporting period or supported cohort. The service aggregates setup completions and execution results by attributed template version.
2. Review completion and success rates. The UI displays the numerator, denominator, sample size and reporting window, distinguishing simulation observations from actual execution metrics.
3. Change the period or version to compare equivalent cohorts. The service avoids mixing incompatible sample definitions and returns explicit insufficient-data status when needed.
4. Open a permitted underlying summary or choose a template based on the observations. Record the displayed values with their freshness timestamp for repeatable review.

```mermaid
flowchart TD
    A["Open template statistics"] --> B["Aggregate attributed setup and run events"]
    B --> C{"Sufficient valid observations for selected cohort?"}
    C -->|Yes| D["Show rates, counts, method and period"]
    C -->|No| E["Show insufficient data with sample count"]
    E --> F["Choose wider eligible period or wait for data"]
```

**Edge cases and recovery**

- Low sample size: suppress or qualify the rate based on policy and still disclose the available count.
- Version has incomplete run linkage: label the coverage limitation and exclude unattributable events from the denominator.
- Deleted or private installations: aggregate only permitted observations and never reveal the underlying customer's identity.

**Acceptance criteria.** A statistic shows reproducible numerator/denominator and version-period context, and a zero-sample template is labeled insufficient data rather than 100 percent successful.

**Related parent journey.** M07-F01. Priority Medium.

<a id="feature-07-07"></a>

### Feature 07.07 — Version notices

**Purpose.** Notify users of improvements and show changes before upgrading.

**Actor and entry.** Builder opens Templates > Installed or clicks a version notice, while an author publishes a new approved template version.

**Prerequisites.** The installed workflow retains a source template version and a newer approved version or update policy exists.

**User and system flow**

1. Open the notice to inspect old and new template version, change summary and important compatibility differences. The service matches updates to installed source references.
2. Request a preview of the changes. The system compares old template, newer template and local draft or published workflow so local modifications are visible.
3. Choose Apply to a new draft or skip/dismiss the notice. The service validates compatibility and records the decision without replacing a published deployment.
4. Review conflicts and test the resulting upgrade draft before publication. A completed upgrade references the new source version and preserves its prior workflow revision for history.

```mermaid
flowchart TD
    A["Open available version notice"] --> B["Compare base, update and local modifications"]
    B --> C{"Upgrade compatible and explicitly accepted?"}
    C -->|Yes| D["Create reviewed upgrade draft"]
    C -->|No| E["Show conflicts or dismiss notice"]
    E --> F["Resolve merge choices or keep current version"]
```

**Edge cases and recovery**

- Local workflow has conflicting edits: generate an explicit conflict review and never overwrite user changes automatically.
- New version is withdrawn or permissions changed: mark the notice unavailable and refuse applying the obsolete update.
- User skips one version: offer the next eligible update based on current installed reference while retaining prior decisions.

**Acceptance criteria.** A version notice exposes relevant differences and applying an update creates an explicit draft, preserving the previously published workflow and local customizations until reviewed.

**Related parent journey.** M07-F03. Priority Medium.

<a id="feature-07-08"></a>

### Feature 07.08 — Template bundles

**Purpose.** Install connected workflows with shared settings and dependencies.

**Actor and entry.** Builder selects a template bundle from the catalog and opens Configure bundle.

**Prerequisites.** An approved bundle manifest lists component template versions, shared settings, connector prerequisites and dependency links.

**User and system flow**

1. Inspect bundle components, data flow and shared settings. The service renders pinned component versions and the required/optional dependency graph.
2. Complete shared settings and credential mappings once, then resolve each component's specific inputs. The UI indicates per-component readiness and dependency order.
3. Review the install plan with component names and target locations. The backend prepares a validated installation transaction or recoverable staged operation with a unique request key.
4. Install the bundle. The system creates linked drafts in dependency order, records component IDs and shared references, and exposes a completion/recovery summary before any publication.

```mermaid
flowchart TD
    A["Open bundle configuration"] --> B["Resolve shared settings and component dependencies"]
    B --> C{"All required components installable?"}
    C -->|Yes| D["Create linked drafts and manifest references"]
    C -->|No| E["Show missing component or dependency issue"]
    E --> F["Correct setup or explicitly cancel"]
```

**Edge cases and recovery**

- Component fails midway: preserve a recoverable installation record, show created versus pending components and retry without duplicating committed drafts.
- Two components require incompatible settings or target name conflict: surface the exact conflict before creating affected drafts.
- Bundle references a retired template version or cycle: block installation and require a corrected approved manifest.

**Acceptance criteria.** A bundle install creates the intended component drafts exactly once, preserves their dependency links and exposes unresolved components without publishing incomplete automation.

**Related parent journey.** M07-F02. Priority High.

<a id="feature-07-09"></a>

### Feature 07.09 — Private library

**Purpose.** Curate approved templates for internal use.

**Actor and entry.** Workspace owner or template reviewer opens Templates > Private library; an author can submit an existing workflow draft from the editor.

**Prerequisites.** Author is permitted to share a workflow template, source can be sanitized and a review policy exists.

**User and system flow**

1. Choose Save as template or Create internal template, then provide title, purpose, instructions and intended audience. The system copies only allowed workflow definition and manifest metadata, removing account secrets and run data.
2. Preview the template and required bindings, then submit for internal review. The service stores a candidate version with its target library and review requirements.
3. An eligible reviewer checks sanitized content, compatibility and audience scope, then approves or rejects with a reason. Approved version becomes discoverable only to permitted members.
4. Library users can open the approved entry for preview and setup. The author can draft a later version without replacing the approved version until review completes.

```mermaid
flowchart TD
    A["Create private template candidate"] --> B["Sanitize definition and review audience"]
    B --> C{"Eligible reviewer approves candidate?"}
    C -->|Yes| D["Publish approved version to private library"]
    C -->|No| E["Keep candidate draft with feedback"]
    E --> F["Revise requested issues and resubmit"]
```

**Edge cases and recovery**

- Workflow contains personal sample records or embedded secrets: block submission or sanitize according to share policy and preview the removed fields.
- Reviewer lacks authority for target audience: prevent approval and route to an eligible reviewer.
- Private template removed from catalog while installations exist: disable fresh installs but preserve existing installed drafts, subject to usage policy.

**Acceptance criteria.** Only reviewed, sanitized template versions are visible to intended workspace members, and a member without library permissions cannot discover or install them.

**Related parent journey.** M07-F03. Priority High.

<a id="feature-07-10"></a>

### Feature 07.10 — Duplicate detection

**Purpose.** Identify similar workflows already present in the workspace.

**Actor and entry.** Builder opens Use template or the setup confirmation and reviews similar workflows in the target workspace.

**Prerequisites.** Actor can inspect permitted existing workflows; template definition has normalized structure and version provenance where available.

**User and system flow**

1. Select a template and target project. The service compares permitted existing workflow manifests and normalized node/edge structure, excluding secret values.
2. Review possible duplicates with similarity reason, title, version and last relevant state. UI distinguishes exact installed source matches from structural suggestions.
3. Open a visible similar workflow to inspect or choose Install separate copy. Record the user's explicit choice and refresh similarity before repeating an install.
4. Proceed through setup. The system uses operation idempotency for a repeated request while allowing a consciously separate installation when policy permits.

```mermaid
flowchart TD
    A["Choose target for installation"] --> B["Inspect similar workflow fingerprints"]
    B --> C{"Likely similar authorized workflow found?"}
    C -->|Yes| D["Show comparison and require explicit choice"]
    C -->|No| E["Continue normal setup"]
    E --> F["Review installation summary"]
```

**Edge cases and recovery**

- Similar workflow is in a restricted project: do not expose its title or definition, and show only allowed scoped guidance.
- False positive due to common starting nodes: show structural match reasons and allow explicit separate install.
- Two installs requested concurrently: use installation request identity to avoid duplicates from retries without blocking independent approved copies.

**Acceptance criteria.** An identical template already installed in the visible workspace is identified before installation, and a deliberate separate-copy decision can proceed with an explicit new installation.

**Related parent journey.** M07-F01. Priority Medium.

<a id="feature-07-11"></a>

### Feature 07.11 — Cost estimate

**Purpose.** Forecast monthly operating cost using expected run volume.

**Actor and entry.** Builder or manager opens Template detail > Cost estimate prior to choosing a plan or installation.

**Prerequisites.** Template manifest includes cost-relevant operations, expected billing categories and either current pricing or explicit unknown pricing status.

**User and system flow**

1. Enter expected monthly run count, average items or records and relevant AI usage assumptions. The UI displays input assumptions and selects the applicable pricing/model version.
2. Calculate projected cost by metered runs, connectors, model usage and known external provider rates. The service returns ranges and separates unknown or externally billed components.
3. Adjust volume and compare scenario outputs. The UI updates estimates and labels the reporting currency, estimation period and known pricing timestamp.
4. Review the forecast before configuration, then attach the accepted assumptions to the setup context where supported. Actual execution costs will be measured separately.

```mermaid
flowchart TD
    A["Open template cost calculator"] --> B["Enter expected volume and compute components"]
    B --> C{"Pricing and workload assumptions sufficient?"}
    C -->|Yes| D["Show estimated monthly components and range"]
    C -->|No| E["Identify unknown rates or missing assumptions"]
    E --> F["Correct inputs or review provider pricing"]
```

**Edge cases and recovery**

- External provider cost is unknown: show the missing component and partial total instead of presenting a false all-inclusive number.
- Volume is zero, negative or beyond supported limits: validate nonnegative supported inputs and maintain units consistently.
- Model/provider rate changes after estimate: show last-known price timestamp and refresh estimate before plan or budget decision.

**Acceptance criteria.** Changing expected usage recalculates the forecast consistently with declared unit prices, and unknown external charges remain clearly separated from known totals.

**Related parent journey.** M07-F01. Priority High.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M07-F01 — Discover and evaluate recipe

![Functional flow diagram and primary screen wireframe for Discover and evaluate recipe](../assets/m07-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Catalog | Browse industry and select template. | List authorized versions and tested requirements. |
| 2. Detail | Inspect workflow and cost estimate. | Compare target registry/provider availability and pricing assumptions. |
| 3. Demo | Run synthetic sample and inspect stats. | Execute isolated fixtures, show expected outputs and evidence. |
| 4. Detail | Select install and check duplicates. | Compare installed version/fingerprint, offer reuse/new copy. |

### Error and alternate path

- **Condition:** Incompatible version or missing estimate.
- **Recovery:** Show blockers and unsupported dependencies before setup.

**Acceptance check.** Customer sees required apps and known/unknown cost before install.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/templates | List templates |
| POST /v1/workspaces/{workspace_id}/templates | Create template |
| PATCH /v1/workspaces/{workspace_id}/templates/{id} | Update template |
| GET /v1/workspaces/{workspace_id}/template-versions | List template versions |
| POST /v1/workspaces/{workspace_id}/template-versions | Create template version |
| GET /v1/workspaces/{workspace_id}/template-installs | List template installs |
| POST /v1/workspaces/{workspace_id}/template-installs | Install a template |

**Related target entities:** templates, template_versions, template_installs.

**Feature groups covered** — 07.01, 07.04, 07.05, 07.06, 07.10, 07.11.

## Flow M07-F02 — Install and customize

![Functional flow diagram and primary screen wireframe for Install and customize](../assets/m07-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Setup wizard | Select project and bundle components. | Prepare new IDs and dependency/install plan. |
| 2. Customization | Describe desired changes and preview AI patch. | Generate scoped proposal and validate graph. |
| 3. Setup | Connect authorized accounts and fill fields. | Remap references, validate environment/grants; instantiate sanitized drafts. |
| 4. Install review | Review and run fixtures. | Commit idempotent installation, link individual resources and test/publish. |

### Error and alternate path

- **Condition:** Required account or bundle item fails setup.
- **Recovery:** Show per-item blockers and retry missing parts without duplication.

**Acceptance check.** Bundle creates new scoped resources and inactive deployments pending tests.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/templates | List templates |
| POST /v1/workspaces/{workspace_id}/templates | Create template |
| PATCH /v1/workspaces/{workspace_id}/templates/{id} | Update template |
| GET /v1/workspaces/{workspace_id}/template-versions | List template versions |
| POST /v1/workspaces/{workspace_id}/template-versions | Create template version |
| GET /v1/workspaces/{workspace_id}/bundles | List bundles |
| POST /v1/workspaces/{workspace_id}/bundles | Create bundle |
| PATCH /v1/workspaces/{workspace_id}/bundles/{id} | Update bundle |
| POST /v1/workspaces/{workspace_id}/bundles/{id}/install | Install a bundle |
| GET /v1/workspaces/{workspace_id}/bundle-items | List bundle items |
| POST /v1/workspaces/{workspace_id}/bundle-items | Create bundle item |
| GET /v1/workspaces/{workspace_id}/template-installs | List template installs |
| POST /v1/workspaces/{workspace_id}/template-installs | Install a template |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |

**Related target entities:** templates, template_versions, bundles, bundle_items, template_installs, workflows.

**Feature groups covered** — 07.02, 07.03, 07.08.

## Flow M07-F03 — Create and version private template

![Functional flow diagram and primary screen wireframe for Create and version private template](../assets/m07-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Library | Save tested workflow as private template. | Sanitize snapshot and remove source credentials/private data. |
| 2. Author review | Add sample I/O, requirements and notes. | Validate dependencies and fixtures; create immutable template version. |
| 3. Update diff | Inspect new release against installed customization. | Mark breaking changes/conflicts and show optional upgrade. |
| 4. Update review | Apply selected updates into draft and retest. | Remap references; preserve current deployed version. |

### Error and alternate path

- **Condition:** Customized node conflicts with update.
- **Recovery:** Keep prior version; ask manual decision and require tests.

**Acceptance check.** Upgrade cannot silently overwrite existing published workflow.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/templates | List templates |
| POST /v1/workspaces/{workspace_id}/templates | Create template |
| PATCH /v1/workspaces/{workspace_id}/templates/{id} | Update template |
| GET /v1/workspaces/{workspace_id}/template-versions | List template versions |
| POST /v1/workspaces/{workspace_id}/template-versions | Create template version |
| GET /v1/workspaces/{workspace_id}/template-installs | List template installs |
| POST /v1/workspaces/{workspace_id}/template-installs | Install a template |
| GET /v1/workspaces/{workspace_id}/versions | List versions |

**Related target entities:** templates, template_versions, template_installs, workflow_versions.

**Feature groups covered** — 07.07, 07.09.

## Rules, state and acceptance

- Install targets own workspace resources and grant checks. Existing installs pin versions; updates produce drafts.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M07-F01 — Customer sees required apps and known/unknown cost before install.
- [ ] M07-F02 — Bundle creates new scoped resources and inactive deployments pending tests.
- [ ] M07-F03 — Upgrade cannot silently overwrite existing published workflow.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 10](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 04 Workflow authoring, 05 Reviews & deployment, 06 Connector registry & SDK, 16 Testing & migration assistant, 18 Metering, analytics & audit, 19 Templates & sector bundles.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
