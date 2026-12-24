# 03. AI workflow builder & assistant

**Planned release:** R1  |  **Module priority:** High  |  **Feature groups:** 17

Turn a business requirement into an editable, testable draft. Show assumptions, required accounts and expected cost before publication.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Builder, business user, reviewer |
| Entry point | Project > AI Assistant / Editor > Ask AI |
| Prerequisites | Approved model, catalog, permissions and budget |
| Lifecycle | Prompt → Clarify → Generate → Validate → Review → Draft |
| Relevant sprint tasks | 1.7–1.9,2.9–2.10,3.10,4.1–4.12 |
| Current repository baseline | Optional provider endpoint and offline lead template only. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [02. Workflow execution engine](./02-workflow-execution-engine.md), [04. Integration management](./04-integration-management.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md), [16. Document intelligence & automation](./16-document-intelligence-automation.md), [25. AI cost & model management](./25-ai-cost-model-management.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

The user enters the Assistant from the project or a selected draft and describes a business outcome in their preferred language (03.01-03.02, 03.15, 03.17). They can attach an authorized diagram or SOP (03.13-03.14), resolve ambiguities and inspect connector, field mapping and expression recommendations (03.05-03.07). A reviewed patch becomes an editable draft in Module 01. During refinement the builder can generate tests and documentation, optimize execution and cost, compare versions or perform a security review (03.03, 03.08-03.09, 03.11-03.12, 03.16). For an incident, the operator opens a scoped explanation and repair proposal, tests it through Module 12, and requests authorized review before publishing or executing (03.04, 03.10). Model access and usage budgets are controlled by Module 25; no conversation proposal becomes a live workflow until the builder completes the normal validation and release path.

```mermaid
flowchart TD
    A["Open Assistant for project or selected draft"] --> B["Describe objective or attach process source"]
    B --> C{"Intent and process details clear?"}
    C -->|No| D["Ask targeted clarifying question"]
    D --> B
    C -->|Yes| E["Generate proposal with connectors mappings and rules"]
    E --> F{"Proposal valid and authorized?"}
    F -->|No| G["Explain blockers and revise proposal"]
    G --> B
    F -->|Yes| H["Builder reviews and accepts selected patch"]
    H --> I["Run generated tests and optional security cost review"]
    I --> J{"Tests and approval satisfied?"}
    J -->|No| E
    J -->|Yes| K["Hand off reviewed draft to Module 01 release"]
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [03.01 Conversation](#feature-03-01) | Create or refine a workflow through several rounds of discussion. | High | M03-F01 |
| [03.02 Clarifying questions](#feature-03-02) | Ask about missing triggers, exceptions, owners and outcomes. | High | M03-F01 |
| [03.03 Optimization](#feature-03-03) | Find redundant steps, repeated requests and slow transformations. | High | M03-F02 |
| [03.04 Assisted repair](#feature-03-04) | Propose a patch, run tests and request approval before release. | High | M03-F03 |
| [03.05 Connector selection](#feature-03-05) | Recommend apps and API operations for the stated objective. | High | M03-F01 |
| [03.06 Semantic mapping](#feature-03-06) | Match fields by meaning even when systems use different names. | High | M03-F01 |
| [03.07 Expression writing](#feature-03-07) | Translate a plain-language rule into a reviewable expression. | High | M03-F01 |
| [03.08 Test generation](#feature-03-08) | Produce successful, invalid and boundary scenarios. | High | M03-F02 |
| [03.09 Documentation](#feature-03-09) | Write business instructions and developer reference material. | High | M03-F02 |
| [03.10 Error explanations](#feature-03-10) | Explain what failed, why it matters and what to inspect next. | High | M03-F03 |
| [03.11 Cost optimization](#feature-03-11) | Compare cheaper models and alternative execution paths. | High | M03-F02 |
| [03.12 Security review](#feature-03-12) | Flag exposed secrets, excessive permissions and risky settings. | High | M03-F02 |
| [03.13 Diagram import](#feature-03-13) | Interpret process screenshots and mark ambiguous connections. | Medium | M03-F01 |
| [03.14 Document import](#feature-03-14) | Extract tasks, decisions and exceptions from SOPs and PDFs. | High | M03-F01 |
| [03.15 Language support](#feature-03-15) | Accept and explain requests in English, Hindi and Gujarati. | High | M03-F01 |
| [03.16 Version comparison](#feature-03-16) | Describe what changed between two versions in plain language. | Medium | M03-F02 |
| [03.17 Opportunity advice](#feature-03-17) | Suggest automations based on the company’s stated requirements. | High | M03-F01 |

## Individual feature flows

Each feature below expands its inventory row into a complete interaction. The parent journey links the feature to the module lifecycle.

<a id="feature-03-01"></a>

### Feature 03.01 — Conversation

**Purpose and actors.** Allow business users and builders to develop a workflow through a multi-turn conversation with the current objective, accepted decisions and draft context visible.

**Entry and prerequisites.** Project > AI Assistant or Editor > Ask AI. The user has project access, approved model and sufficient budget.

**Priority and parent journey.** High. [M03-F01](#flow-m03-f01--describe-business-process-and-draft).

**User and system flow**

1. Start a conversation with a business description and optional existing workflow context. **System response.** Create a scoped conversation and snapshot relevant permitted context, model choice and request identity.
2. Inspect the assistant's summary, questions, assumptions and suggested steps. **System response.** Record answers and unresolved details in conversation state linked to the draft revision, excluding secrets.
3. Respond with corrections or refine a prior instruction. **System response.** Generate a new proposal against current accepted intent and distinguish existing decisions from newly assumed ones.
4. Review the displayed graph patch and accept selected changes. **System response.** Apply approved mutations only to the editable draft and retain the conversation/proposal lineage.

```mermaid
flowchart TD
    A["Submit business objective in chat"] --> B["Update accepted intent and generate proposal"]
    B --> C{"User satisfied with reviewed proposal?"}
    C -->|Yes| D["Apply selected validated draft patch"]
    C -->|No| E["Continue conversation with revised intent"]
```

**Edge cases and recovery**

- **A conversation is re-opened after workflow revision changes** Show the source revision mismatch and require refresh before generating executable patch.
- **Model request is rejected by quota or provider** Keep conversation and prior draft intact, report exact cause and enable retry only when permitted.
- **A user asks to edit a restricted workflow or use unauthorized connector** Explain the unavailable capability without exposing protected details.

**Acceptance.** A user can correct the assistant over multiple turns and accept a revision-specific proposal without any unapproved live action.

<a id="feature-03-02"></a>

### Feature 03.02 — Clarifying questions

**Purpose and actors.** Ask targeted questions about missing trigger, required data, owners, decisions and exceptions before constructing a workflow that could behave incorrectly.

**Entry and prerequisites.** Assistant conversation after an incomplete requirement. User has a draft business intent with unanswered required fields.

**Priority and parent journey.** High. [M03-F01](#flow-m03-f01--describe-business-process-and-draft).

**User and system flow**

1. Inspect requested trigger, input, decision or outcome clarification. **System response.** Identify missing required elements using the current intent and connector catalog; prioritize blockers.
2. Choose a suggested answer or enter a custom response. **System response.** Update the structured requirement and mark assumptions explicitly confirmed or unresolved.
3. Review the clarified intent and open issues. **System response.** Re-evaluate completeness, avoid repeating resolved questions and separate optional choices from blockers.
4. Request generation after essential questions are answered. **System response.** Build the preview proposal from confirmed values, preserving explicit unknowns on non-critical fields.

```mermaid
flowchart TD
    A["Analyze draft business requirement"] --> B["Identify blocking missing details"]
    B --> C{"Required details resolved?"}
    C -->|Yes| D["Generate proposal with confirmed intent"]
    C -->|No| E["Ask next specific clarification"]
```

**Edge cases and recovery**

- **User skips a question that controls an external action** Keep that action unresolved or disabled until they explicitly decide.
- **User answers two related questions inconsistently** Surface the conflict and ask which behavior is intended before proceeding.
- **New source information invalidates an earlier answer** Reopen the specific decision and preserve its prior answer history.

**Acceptance.** The assistant will ask about the destination/exception handling of an underspecified workflow before proposing any action requiring those details.

<a id="feature-03-03"></a>

### Feature 03.03 — Optimization

**Purpose and actors.** Help workflow builders find redundancies, repeated external calls and slow transformations, then review evidence-based refactoring proposals.

**Entry and prerequisites.** Editor > Ask AI > Optimize workflow. The selected graph revision and optionally authorized timing trace are available.

**Priority and parent journey.** High. [M03-F02](#flow-m03-f02--refine-and-optimize-draft).

**User and system flow**

1. Select scope, such as whole graph or a slow branch, and run optimization analysis. **System response.** Inspect graph dependencies, operation properties, retained durations and repeated-call inputs without mutating the draft.
2. Review candidate changes with expected benefit and affected nodes. **System response.** Explain evidence, likely semantic change and prerequisites; mark speculative savings as estimates.
3. Choose a proposed optimization and inspect its diff. **System response.** Validate node contracts and control-flow, preserving unrelated nodes and pinned effects.
4. Run equivalence or regression tests before accepting the change. **System response.** Compare expected outputs and behavior, then store accepted patch only when reviewed.

```mermaid
flowchart TD
    A["Select graph or slow branch for analysis"] --> B["Analyze repeated calls and dependencies"]
    B --> C{"Proposal preserves required behavior?"}
    C -->|Yes| D["Run regression and save reviewed patch"]
    C -->|No| E["Reject proposal or revise assumptions"]
```

**Edge cases and recovery**

- **Repeated calls use different credentials or inputs** Do not merge them automatically; identify their distinct business effect.
- **An apparent redundant step has a side effect** Preserve it unless the user demonstrates an equivalent safe operation and approves the change.
- **No performance traces exist** Label optimization as structural or speculative; request baseline measurement before claiming latency improvement.

**Acceptance.** Optimization identifies a concrete repeated-call or slow branch, displays its reasoning and permits acceptance only as an inspectable tested draft patch.

<a id="feature-03-04"></a>

### Feature 03.04 — Assisted repair

**Purpose and actors.** Allow support engineers and builders to turn an observed failed run into an inspected repair proposal with test evidence and required release approval.

**Entry and prerequisites.** Runs > Incident > Ask AI to repair. Retained authorized trace, pinned failed version and editable draft ownership are required.

**Priority and parent journey.** High. [M03-F03](#flow-m03-f03--diagnose-and-repair-incident).

**User and system flow**

1. Open the failure and select Assisted repair. **System response.** Collect redacted failure evidence, exact contract and node configuration within grant and budget.
2. Inspect proposed config/graph diff, root-cause reasoning and test plan. **System response.** Validate proposal against current connector registry and mark any unsupported assumptions or credentials.
3. Apply the proposal to a new or selected editable draft and run proposed fixtures. **System response.** Create draft changes without mutating the immutable failed deployment; record test result against the repair revision.
4. Request required review and publish after successful validation. **System response.** Gate release on approved test result and hand off changed version to the normal deployment/recovery flow.

```mermaid
flowchart TD
    A["Open failed node repair assistant"] --> B["Generate reviewable patch and regression fixture"]
    B --> C{"Fix tests pass and approval granted?"}
    C -->|Yes| D["Publish approved repaired version"]
    C -->|No| E["Keep prior version and revise patch"]
```

**Edge cases and recovery**

- **Provider failure was transient rather than a configuration defect** Recommend operational retry/recovery instead of unnecessary graph changes.
- **An attempted fix alters unrelated side effects** Show a risky diff, require narrower changes or explicit approval and test.
- **Graph revision changes after the patch was generated** Mark proposal stale and rebase or regenerate on the current draft before saving.

**Acceptance.** Repair suggestions derive from the observed failure, run against a specific draft and never publish until required tests and approvals pass.

<a id="feature-03-05"></a>

### Feature 03.05 — Connector selection

**Purpose and actors.** Recommend concrete connector apps and operations that satisfy the requested business effect and current installation/credential constraints.

**Entry and prerequisites.** Assistant conversation or Editor > Ask AI > Choose connector. Confirmed objective and authorized registry are available.

**Priority and parent journey.** High. [M03-F01](#flow-m03-f01--describe-business-process-and-draft).

**User and system flow**

1. Describe the needed action, destination system and business result. **System response.** Search eligible connector operations by capability, input/output contract and operation scope.
2. Inspect ranked connector choices, installation and authentication requirements. **System response.** Identify unavailable connectors, side-effect class and required account without treating a product name as proof of capability.
3. Choose an operation and specify the applicable account or request setup. **System response.** Pin the selected connector operation version in the draft proposal and validate that binding can be satisfied.
4. Accept and inspect the proposed node. **System response.** Create a compatible editable node or direct the builder to Integration Management/Credentials for blockers.

```mermaid
flowchart TD
    A["Describe desired app operation"] --> B["Search allowed operation contracts"]
    B --> C{"Compatible provider operation available?"}
    C -->|Yes| D["Propose pinned connector node"]
    C -->|No| E["Offer setup or alternative capability"]
```

**Edge cases and recovery**

- **The recommended connector is installed but does not support the requested operation** Mark the capability unsupported and offer private connector creation or permitted alternatives.
- **A connector exists but user lacks its credential grant** Explain missing connection without disclosing credentials and route authorized setup.
- **Multiple connectors perform similar actions with different write semantics** Explain the differences and let the builder choose instead of deciding silently.

**Acceptance.** The assistant recommends an actual versioned operation from the authorized registry and clearly identifies required account/setup before acceptance.

<a id="feature-03-06"></a>

### Feature 03.06 — Semantic mapping

**Purpose and actors.** Map semantically equivalent fields across heterogeneous connector schemas while allowing users to resolve uncertainty and inspect type conversions.

**Entry and prerequisites.** Assistant > Map fields from an accepted source and destination operation; schemas/sample metadata must be available.

**Priority and parent journey.** High. [M03-F01](#flow-m03-f01--describe-business-process-and-draft).

**User and system flow**

1. Select the source output and destination inputs. **System response.** Load authorized schema names, descriptions, types and redacted sample context.
2. Review semantic mapping recommendations and explanation. **System response.** Score name/description matches, identify incompatible types and mark low-confidence alternatives.
3. Accept, change or decline each field recommendation. **System response.** Create explicit field expressions or approved transforms and validate required destination fields.
4. Preview mapped sample and save mapping into the draft. **System response.** Apply only approved compatible mappings and surface missing values or transformations.

```mermaid
flowchart TD
    A["Select source and destination schemas"] --> B["Rank semantic matches and conversions"]
    B --> C{"Required mappings reviewed and compatible?"}
    C -->|Yes| D["Insert verified mapping expressions"]
    C -->|No| E["Ask user to resolve uncertain fields"]
```

**Edge cases and recovery**

- **Two source fields share the same meaning but differ in scope** Display contextual descriptions and samples for explicit selection.
- **One system stores a currency field as formatted text** Recommend a verified conversion, including currency assumptions, rather than raw string assignment.
- **Retained samples contain confidential data** Use permitted metadata and redacted samples only, and never display restricted raw values.

**Acceptance.** The assistant can propose mapping customer_id to clientId when they represent the same entity, but ambiguous or incompatible inputs remain unresolved until reviewed.

<a id="feature-03-07"></a>

### Feature 03.07 — Expression writing

**Purpose and actors.** Convert a builder's plain-language condition or transformation into a reviewable, syntactically valid expression with safe evaluation behavior.

**Entry and prerequisites.** Node inspector > Expression > Ask AI. Current node input schema and supported expression grammar are available.

**Priority and parent journey.** High. [M03-F01](#flow-m03-f01--describe-business-process-and-draft).

**User and system flow**

1. Describe the rule in business terms and select expected output type. **System response.** Extract referenced input paths, operations and intended comparison/transform.
2. Review expression text, substituted fields and any assumptions. **System response.** Parse into supported expression structure and show missing fields or unsupported functions.
3. Edit the rule or choose test sample values. **System response.** Evaluate within a sandbox against redacted fixtures and report type/result mismatches.
4. Accept the expression after inspection. **System response.** Store the validated expression and leave node configuration blocked if required inputs are unresolved.

```mermaid
flowchart TD
    A["Describe expression in plain language"] --> B["Generate and evaluate safe expression"]
    B --> C{"Syntax type and test valid?"}
    C -->|Yes| D["Store reviewed expression in draft"]
    C -->|No| E["Show error and revise expression"]
```

**Edge cases and recovery**

- **Rule refers to a nonexistent field** Highlight the unresolved field and propose only actual schema paths.
- **Generated text contains unsupported execution or code constructs** Reject parsing and offer an equivalent supported expression if available.
- **Null or missing value changes the boolean result unexpectedly** Show explicit sample output and ask for required fallback semantics.

**Acceptance.** A reviewed expression passes grammar/type validation and evaluates as expected for normal and missing-input fixtures before being saved.

<a id="feature-03-08"></a>

### Feature 03.08 — Test generation

**Purpose and actors.** Generate executable test scenarios and expected outcomes from the current workflow branches, validation constraints, side effects and stated exceptions.

**Entry and prerequisites.** Editor > Ask AI > Generate tests. A selected draft revision and node contracts are available.

**Priority and parent journey.** High. [M03-F02](#flow-m03-f02--refine-and-optimize-draft).

**User and system flow**

1. Choose scenario scope, branch coverage and any business examples. **System response.** Inspect graph paths, required fields and guard conditions to derive success, invalid and boundary cases.
2. Review proposed sample inputs and expected outputs in the test preview. **System response.** Mark assumptions, avoid live customer data and flag unsupported fixture behavior.
3. Select or edit tests and link permitted connector mocks. **System response.** Save reviewed fixtures against the specific graph revision in the simulation lab.
4. Run selected tests and inspect actual versus expected behavior. **System response.** Persist execution evidence and mismatches, leaving release status blocked where test policy requires it.

```mermaid
flowchart TD
    A["Choose workflow and test coverage"] --> B["Generate fixtures and expected outcomes"]
    B --> C{"Fixtures valid and expectations reviewed?"}
    C -->|Yes| D["Save and execute in Simulation Lab"]
    C -->|No| E["Correct invalid or uncertain scenario"]
```

**Edge cases and recovery**

- **Generated fixture would perform a real write** Require a simulation/mocked connector context, keeping live execution disabled.
- **An expected result is ambiguous because a rule is unstated** Mark unresolved expectation and request the builder to define it before asserting success.
- **Graph revision changes after test generation** Flag cases stale and refresh branch/contract references.

**Acceptance.** Generated tests include normal, invalid and boundary inputs for relevant branches and execute only through the reviewed simulation path.

<a id="feature-03-09"></a>

### Feature 03.09 — Documentation

**Purpose and actors.** Produce business usage guidance and developer reference material that is traceable to the actual workflow revision and editable by a reviewer.

**Entry and prerequisites.** Assistant > Documentation. A permitted graph, verified node contracts and business instructions context are available.

**Priority and parent journey.** High. [M03-F02](#flow-m03-f02--refine-and-optimize-draft).

**User and system flow**

1. Choose business guide, developer reference or both and select the target version. **System response.** Capture permitted metadata, operation schemas, configured decisions and known prerequisites without secrets.
2. Review generated sections, warnings, assumptions and linked nodes. **System response.** Validate documented references against the source revision and mark uncertain descriptions.
3. Edit and approve language, setup steps and support instructions. **System response.** Store the approved document revision and its associated graph version.
4. Regenerate or compare when behavior changes. **System response.** Preserve human edits, mark outdated sections and allow generation of a reviewable diff.

```mermaid
flowchart TD
    A["Select documentation audience and revision"] --> B["Generate and verify reference sections"]
    B --> C{"Reviewer accepts accurate references?"}
    C -->|Yes| D["Save version-bound guide"]
    C -->|No| E["Revise unsupported or stale text"]
```

**Edge cases and recovery**

- **Generated guide mentions a nonexistent endpoint** Flag it through reference checking and require edit before acceptance.
- **Workflow includes protected payload or credential data** Redact those values at source collection and do not insert them into generated guides.
- **Published version changes after approval** Keep the old guide linked to its old version and show need for a new review.

**Acceptance.** Business and developer documents reflect the selected graph version, contain no protected values and can be reviewed and updated independently of runtime state.

<a id="feature-03-10"></a>

### Feature 03.10 — Error explanations

**Purpose and actors.** Explain a failed execution in plain language with direct trace references, impact context and bounded investigation steps.

**Entry and prerequisites.** Runs > failed node or Incident > Explain error. User needs access to retained redacted evidence for the exact run/version.

**Priority and parent journey.** High. [M03-F03](#flow-m03-f03--diagnose-and-repair-incident).

**User and system flow**

1. Select a failed step and ask for an explanation. **System response.** Retrieve authorized error class, attempt timing, configuration and sanitized provider response.
2. Review the likely cause, confidence, observed evidence and affected downstream steps. **System response.** Separate recorded facts from hypothesis and identify information missing from the trace.
3. Open a cited log or node configuration from the explanation. **System response.** Navigate to the authorized run or pinned graph reference and support comparison with a healthy run.
4. Choose recommended next action, such as credential review, retry policy review or assisted repair. **System response.** Route to existing controls and require authorization, leaving run state unchanged until approved action.

```mermaid
flowchart TD
    A["Open failed step for explanation"] --> B["Analyze redacted error and version evidence"]
    B --> C{"Evidence supports stated cause?"}
    C -->|Yes| D["Show cause impact and next inspection"]
    C -->|No| E["Show uncertainty and request evidence"]
```

**Edge cases and recovery**

- **Trace retention removed the provider response** Explain which evidence is missing and avoid guessing a definitive cause.
- **A timeout leaves external write status uncertain** Recommend reconciliation and warn against blind retry.
- **A redacted sensitive value is central to the error** Describe its type or validity issue without attempting to reveal the value.

**Acceptance.** Explanation links to exact retained facts, labels hypotheses and suggests a specific next investigation while leaving recovery to approved controls.

<a id="feature-03-11"></a>

### Feature 03.11 — Cost optimization

**Purpose and actors.** Help builders compare model and connector cost alternatives and choose a tested workflow design that achieves the business goal within expected spend.

**Entry and prerequisites.** Editor > Ask AI > Cost optimize. Graph revision, workload assumptions and verified pricing sources are available where known.

**Priority and parent journey.** High. [M03-F02](#flow-m03-f02--refine-and-optimize-draft).

**User and system flow**

1. Set expected run volume, quality constraints and cost target. **System response.** Associate scenario assumptions and cost unit with the analysis request.
2. Review per-step costs and candidate cheaper models or alternative execution paths. **System response.** Calculate comparable estimates, disclose missing prices, tradeoffs and behavior changes.
3. Select a candidate and preview proposed node, model or route changes. **System response.** Validate model/connector eligibility, compatibility and workspace policy.
4. Run agreed evaluation fixtures and accept only if behavior and constraints pass. **System response.** Apply reviewed patch as a draft and attach the estimate/evaluation evidence.

```mermaid
flowchart TD
    A["Define workload quality and spend target"] --> B["Compare authorized alternative paths"]
    B --> C{"Alternative meets quality and cost rules?"}
    C -->|Yes| D["Apply reviewed tested lower-cost draft"]
    C -->|No| E["Keep existing path and show tradeoff"]
```

**Edge cases and recovery**

- **A lower-cost model is not approved for workspace data** Exclude it regardless of price or flag it unavailable, with approved alternatives only.
- **Current or candidate rate is unknown** Avoid declaring savings as factual; show scenario limits and missing source data.
- **Cheaper path changes output quality or required side effects** Reject it if regression/evaluation criteria fail, preserving the original behavior.

**Acceptance.** Cost optimization presents testable alternatives with assumptions, and never installs an unapproved provider solely because its price is lower.

<a id="feature-03-12"></a>

### Feature 03.12 — Security review

**Purpose and actors.** Analyze accessible workflow configuration for exposed secret values, unnecessary scopes and risky write behavior and propose actionable corrections.

**Entry and prerequisites.** Editor > Ask AI > Security review. Current draft/version, connector contracts and sanitized policy metadata are available.

**Priority and parent journey.** High. [M03-F02](#flow-m03-f02--refine-and-optimize-draft).

**User and system flow**

1. Choose whole workflow or selected nodes for review. **System response.** Scan permitted structure, connection references, required scopes, data movement and write effect classifications.
2. Inspect findings with severity, affected node/setting and evidence. **System response.** Redact actual secret values, note policy requirements and distinguish observed findings from potential risks.
3. Open a finding and apply a reviewed safer change or request credential policy adjustment. **System response.** Validate the narrower configuration and route credential/account changes to Module 06; retain original revision.
4. Re-run review and required simulation. **System response.** Record resolved/unresolved findings and link required approval or release gate to the new draft.

```mermaid
flowchart TD
    A["Select workflow for risk review"] --> B["Evaluate policy and bindings securely"]
    B --> C{"High-risk findings resolved?"}
    C -->|Yes| D["Save reviewed remediation and test"]
    C -->|No| E["Keep release blocked or request decision"]
```

**Edge cases and recovery**

- **An embedded secret is detected in a literal value** Show only a masked location, require secret migration/rotation where appropriate, and prevent inclusion in AI prompts.
- **Operation needs a broader scope than current account policy allows** Report the mismatch and offer narrower alternatives rather than silently granting permission.
- **Security scanner cannot inspect an opaque custom action** Label the action unverifiable and require human review according to policy.

**Acceptance.** Review identifies an actual risky field or scope by node, protects the underlying secret value and confirms remediation only after validation.

<a id="feature-03-13"></a>

### Feature 03.13 — Diagram import

**Purpose and actors.** Convert an authorized process screenshot or diagram into a reviewed draft intent while preserving ambiguity around unreadable labels and connections.

**Entry and prerequisites.** Assistant > Import diagram. User has rights to use the diagram, approved file type/size and model capability.

**Priority and parent journey.** Medium. [M03-F01](#flow-m03-f01--describe-business-process-and-draft).

**User and system flow**

1. Upload the image and inspect its recognized steps and decision paths. **System response.** Scan file safely, extract visible process text and edges with source-region references and confidence.
2. Correct uncertain labels, decision directions or ambiguous crossings. **System response.** Update structured process representation, marking each unresolved path rather than inventing it.
3. Map process steps to recommended connector operations and triggers. **System response.** Generate draft proposal against the authorized registry, retaining unsupported requirements as unresolved.
4. Review and accept the resulting graph patch. **System response.** Create editable workflow revision only from confirmed interpretation and valid operations.

```mermaid
flowchart TD
    A["Upload process diagram"] --> B["Extract steps and connection candidates"]
    B --> C{"All critical branches confirmed?"}
    C -->|Yes| D["Propose reviewed workflow draft"]
    C -->|No| E["Highlight ambiguity and ask correction"]
```

**Edge cases and recovery**

- **Diagram has unreadable text or crossing lines** Show source region and candidate interpretations, requiring selection before a critical branch is added.
- **Image depicts an unsupported manual handoff** Represent it as an unresolved requirement or approved human task rather than inventing a connector.
- **File processing fails or attachment exceeds size policy** Reject safely and preserve conversation, offering optimized re-upload or typed process description.

**Acceptance.** Imported diagram produces a traceable editable graph proposal and unresolved branches remain visible until the user confirms them.

<a id="feature-03-14"></a>

### Feature 03.14 — Document import

**Purpose and actors.** Extract workflow steps, roles, decisions, schedules and exception rules from approved SOP documents and use a reviewed extraction to propose a workflow.

**Entry and prerequisites.** Assistant > Import document. Authorized PDF/SOP, file scanner and permitted document extraction/model capability are prerequisites.

**Priority and parent journey.** High. [M03-F01](#flow-m03-f01--describe-business-process-and-draft).

**User and system flow**

1. Upload the SOP and inspect extracted sections and tasks. **System response.** Parse allowed pages, identify tasks/owners/conditions and associate source-page references.
2. Review exceptions, branches and required handoffs in the extraction preview. **System response.** Mark contradictory or missing instructions and distinguish interpretation from quoted source.
3. Correct extraction or answer clarification questions. **System response.** Update confirmed intent with explicit unresolved items; map supported tasks to authorized connector operations.
4. Inspect proposed draft and accept reviewed changes. **System response.** Store selected workflow patch, preserve source linkage and require normal graph validation/test workflow.

```mermaid
flowchart TD
    A["Upload process document"] --> B["Extract tasks decisions and exceptions"]
    B --> C{"Critical instructions clear and confirmed?"}
    C -->|Yes| D["Generate validated draft proposal"]
    C -->|No| E["Show source ambiguity and clarify"]
```

**Edge cases and recovery**

- **Scanned PDF pages have poor OCR or missing text** Mark affected pages unreadable and request a clearer copy/manual clarification.
- **Two sections contradict each other on an exception** Cite both source sections and require user resolution before generating that decision.
- **Document includes sensitive credentials or personal data** Redact protected content and restrict the extracted/context data according to source permissions.

**Acceptance.** A SOP import yields reviewed process steps and source references, and conflicting instructions remain unresolved until the user decides.

<a id="feature-03-15"></a>

### Feature 03.15 — Language support

**Purpose and actors.** Let users express business intent and review explanations in English, Hindi or Gujarati while keeping workflow identifiers and technical expressions consistent.

**Entry and prerequisites.** Assistant chat language selector or automatic detected language. Supported language model and authorized project context are available.

**Priority and parent journey.** High. [M03-F01](#flow-m03-f01--describe-business-process-and-draft).

**User and system flow**

1. Choose or begin speaking/typing in a supported language. **System response.** Detect or retain the selected language and use it for assistant responses and clarifications.
2. Review translated business descriptions and connector suggestions. **System response.** Preserve exact identifiers, API field paths and executable expressions while localizing prose.
3. Correct ambiguous terms or switch language mid-conversation. **System response.** Update preferred language without discarding accepted intent; ask for clarification where meaning changed.
4. Accept a reviewed draft and optionally generate localized guidance. **System response.** Attach localized labels or documentation to the graph version while keeping canonical operations unchanged.

```mermaid
flowchart TD
    A["Enter supported-language request"] --> B["Interpret intent and preserve identifiers"]
    B --> C{"Business meaning confirmed?"}
    C -->|Yes| D["Return localized reviewed proposal"]
    C -->|No| E["Ask clarification in selected language"]
```

**Edge cases and recovery**

- **Input contains mixed Hindi, Gujarati and English technical terms** Keep technical names unmodified and clarify ambiguous business phrases instead of replacing them silently.
- **A model cannot confidently interpret a phrase** Show uncertainty and request rephrasing or alternate supported language.
- **A user switches language after approval of prior requirements** Retain accepted canonical requirement values and only localize their presentation.

**Acceptance.** Equivalent supported-language requests result in compatible canonical graph behavior, with translated explanation and unchanged node/field identifiers.

<a id="feature-03-16"></a>

### Feature 03.16 — Version comparison

**Purpose and actors.** Explain differences between two workflow versions to builders and business reviewers, including changed effects, conditions, mappings and required credentials.

**Entry and prerequisites.** Workflow history > Compare versions > Explain with AI. Selected versions must be accessible with retained graph snapshots.

**Priority and parent journey.** Medium. [M03-F02](#flow-m03-f02--refine-and-optimize-draft).

**User and system flow**

1. Choose baseline and comparison versions. **System response.** Load immutable graph states and calculate structured diff by stable node/edge/configuration identifiers.
2. Inspect generated plain-language changes and affected branches. **System response.** Bind explanations to exact diff items, flag altered side effects/security and note uncertain semantic impact.
3. Open a changed node or field in each version. **System response.** Navigate to the matching read-only revision snapshot and show redacted configuration differences.
4. Accept a comparison summary for release review or request further analysis. **System response.** Store summary against version pair; no graph mutation is caused by comparison.

```mermaid
flowchart TD
    A["Choose two immutable versions"] --> B["Calculate graph diff and explain effects"]
    B --> C{"Relevant change evidence available?"}
    C -->|Yes| D["Show version-bound explanation"]
    C -->|No| E["Show missing snapshot or ambiguous effect"]
```

**Edge cases and recovery**

- **Version belongs to a different unauthorized project** Reject comparison without revealing its version details.
- **Node was deleted and recreated with a different ID** Label add/remove unless equivalence can be established and reviewed.
- **A credential changes but values cannot be shown** Explain binding change and required authorization without revealing secret content.

**Acceptance.** The comparison names actual altered operations and conditions for the exact selected pair while preserving the immutable source versions.

<a id="feature-03-17"></a>

### Feature 03.17 — Opportunity advice

**Purpose and actors.** Help a business owner identify potential repetitive processes to automate using their stated goals and constraints, with scoped next steps and uncertain assumptions.

**Entry and prerequisites.** Project > Assistant > Opportunity advice. User selects company context, intended outcome and permitted project metadata.

**Priority and parent journey.** High. [M03-F01](#flow-m03-f01--describe-business-process-and-draft).

**User and system flow**

1. Describe operational pain points, repetitive tasks, frequency and current systems. **System response.** Capture stated requirement and distinguish evidence from assumption, without scanning unauthorized systems.
2. Review ranked automation suggestions and their potential triggers, owners, required integrations and expected benefits. **System response.** Evaluate feasibility using approved connector catalog and supplied volume/cost information.
3. Select one opportunity and answer follow-up questions about desired outcome and exception handling. **System response.** Convert the chosen opportunity into a structured draft requirement, preserving unresolved items.
4. Send the opportunity to the workflow builder or exploration backlog. **System response.** Create a traceable proposal only, with constraints and explicit required setup.

```mermaid
flowchart TD
    A["Describe company process pain points"] --> B["Rank feasible automation opportunities"]
    B --> C{"Opportunity selected and requirements clear?"}
    C -->|Yes| D["Create structured draft requirement"]
    C -->|No| E["Gather evidence or defer opportunity"]
```

**Edge cases and recovery**

- **No connector or API supports a suggested system** Mark feasibility blocked and offer manual task or connector discovery rather than false automation.
- **Benefit estimate lacks time/volume evidence** Present qualitative potential or a range, with assumptions.
- **Advice involves sensitive actions or human judgment** Require explicit owner, approval/exception policy and reviewable draft instead of autonomous action.

**Acceptance.** Advice provides feasible, traceable opportunities and turns a selected one into an editable requirement without automatically deploying a process.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M03-F01 — Describe business process and draft

![Functional flow diagram and primary screen wireframe for Describe business process and draft](../assets/m03-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Assistant chat | Describe a goal or upload SOP/diagram in English, Hindi or Gujarati. | Create scoped request and extract permitted input; identify ambiguous details. |
| 2. Requirement review | Answer questions about trigger, exceptions, systems and owners. | Create structured requirement and unresolved dependencies. |
| 3. Draft preview | Review nodes, semantic mappings and expressions. | Generate structured output constrained by approved registry; validate graph and mark uncertainties. |
| 4. Draft preview | Accept selected suggestions. | Create editable draft with assumptions and test/setup tasks; route to builder. |

### Error and alternate path

- **Condition:** Invalid JSON, unsupported node, ambiguous edge or provider unavailable.
- **Recovery:** Reject invalid output; offer bounded regeneration or manual correction, preserve prior graph.

**Acceptance check.** A multilingual prompt with an ambiguous trigger produces clarification and a schema-valid editable graph.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/prompts | List prompts |
| POST /v1/workspaces/{workspace_id}/prompts | Create prompt |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |
| GET /v1/workspaces/{workspace_id}/node-types | List node types |

**Related target entities:** model_calls, ai_drafts, prompts, workflows, node_types.

**Feature groups covered** — 03.01, 03.02, 03.05, 03.06, 03.07, 03.13, 03.14, 03.15, 03.17.

## Flow M03-F02 — Refine and optimize draft

![Functional flow diagram and primary screen wireframe for Refine and optimize draft](../assets/m03-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Editor assistant | Ask for specific workflow improvement or version explanation. | Provide authorized redacted graph and registry context, pin base revision. |
| 2. Proposed diff | Review docs, cost and security recommendations. | Validate patch, field mappings, permissions and generated test cases. |
| 3. Diff | Accept selected edits or reject. | Apply new revision after base check, preserve previous version and decisions. |
| 4. Test lab | Run generated success/failure scenarios. | Use fixtures only, compare outputs and record coverage. |

### Error and alternate path

- **Condition:** Base changed or proposal changes business outcome.
- **Recovery:** Show conflict/diff and require explicit rebase or reject untestable patch.

**Acceptance check.** Rejection preserves graph; accepted changes have evidence against their actual revision.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/prompts | List prompts |
| POST /v1/workspaces/{workspace_id}/prompts | Create prompt |
| POST /v1/workspaces/{workspace_id}/ai-drafts/{id}/apply | Apply a reviewed draft |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |
| GET /v1/workspaces/{workspace_id}/versions | List versions |
| GET /v1/workspaces/{workspace_id}/test-cases | List test cases |
| POST /v1/workspaces/{workspace_id}/test-cases | Create test case |
| PATCH /v1/workspaces/{workspace_id}/test-cases/{id} | Update test case |
| GET /v1/workspaces/{workspace_id}/test-results | List test results |
| POST /v1/workspaces/{workspace_id}/test-results | Execute a test case |

**Related target entities:** model_calls, ai_drafts, prompts, workflows, test_cases, test_results, workflow_versions.

**Feature groups covered** — 03.03, 03.08, 03.09, 03.11, 03.12, 03.16.

## Flow M03-F03 — Diagnose and repair incident

![Functional flow diagram and primary screen wireframe for Diagnose and repair incident](../assets/m03-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Run incident | Request explanation. | Collect redacted error, step version and allowed config. |
| 2. Assistant diagnosis | Review observed facts, hypotheses and recommended checks. | Return bounded correction or manual action; preserve original error. |
| 3. Repair review | Accept into private draft and simulate. | Validate patch and compare expected outputs against fixtures. |
| 4. Repair review | Submit passing repair for release and select recovery. | Use review/deploy flow and reconcile uncertain effects before retry. |

### Error and alternate path

- **Condition:** Insufficient trace or tests fail.
- **Recovery:** Retain incident and working deployment; offer manual diagnosis.

**Acceptance check.** Mapping error receives reviewable patch whose publication requires passing validation and test.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/prompts | List prompts |
| POST /v1/workspaces/{workspace_id}/prompts | Create prompt |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |

**Related target entities:** model_calls, ai_drafts, prompts, workflows.

**Interface details still to define.**

- runs has no dedicated matching operation in the selected domains. Confirm interface design before implementation.
- incidents has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 03.04, 03.10.

## Rules, state and acceptance

- AI proposals never directly deploy a live change. Check model, cost and data policy per request. Preserve prompts and audit evidence within scoped retention.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M03-F01 — A multilingual prompt with an ambiguous trigger produces clarification and a schema-valid editable graph.
- [ ] M03-F02 — Rejection preserves graph; accepted changes have evidence against their actual revision.
- [ ] M03-F03 — Mapping error receives reviewable patch whose publication requires passing validation and test.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 6](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 04 Workflow authoring, 06 Connector registry & SDK, 13 AI gateway & generation, 16 Testing & migration assistant, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
