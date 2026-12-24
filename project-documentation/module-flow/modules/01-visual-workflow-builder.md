# 01. Visual workflow builder

**Planned release:** R1  |  **Module priority:** High  |  **Feature groups:** 18

Help a business owner understand what happens to a lead while a developer inspects the exact operations behind each step.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Builder, developer, business reviewer |
| Entry point | Project > Workflows > New/open draft |
| Prerequisites | Project edit grant, active node registry, optional test data |
| Lifecycle | Draft → Validated → Tested → Published → Deployed |
| Relevant sprint tasks | 2.1–2.12,4.1–4.4 |
| Current repository baseline | Basic React Flow canvas, five node types, inspector, version save and publish. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [02. Workflow execution engine](./02-workflow-execution-engine.md), [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [04. Integration management](./04-integration-management.md), [05. Execution history & debugging](./05-execution-history-debugging.md), [06. Credentials & security](./06-credentials-security.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

A builder enters the project workflow library, creates or opens an editable revision, and builds the graph using suggestions, mappings and validation (01.01-01.03, 01.07-01.10). Workspace controls, reusable groups and collaboration support a growing graph (01.04-01.06, 01.11, 01.13-01.14, 01.16). In Business Mode the reviewer checks understandable steps, voice proposals, estimated cost and generated guidance (01.12, 01.15, 01.17-01.18). The builder resolves validation errors, runs a simulation in Module 12 and obtains any required approval. Publishing pins the validated revision; Module 02 executes the deployed version. Future edits create a new draft while runs retain their pinned version.

```mermaid
flowchart TD
    A["Project workflow library"] --> B["Create or open draft revision"]
    B --> C["Add nodes and connections; map fields"]
    C --> D{"Graph and credentials valid?"}
    D -->|No| E["Inspect issues and repair draft"]
    E --> C
    D -->|Yes| F["Save revision and simulate"]
    F --> G{"Test and required review passed?"}
    G -->|No| C
    G -->|Yes| H["Publish immutable version and deploy"]
    H --> I["Module 02 run and Module 05 evidence"]
```

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [01.01 Next-step suggestions](#feature-01-01) | Rank compatible nodes using the current step and available data. | High | M01-F01 |
| [01.02 Automatic layout](#feature-01-02) | Arrange branches and joins into readable paths. | High | M01-F01 |
| [01.03 AI completion](#feature-01-03) | Draft the remaining steps from the stated objective. | High | M01-F01 |
| [01.04 Collapsible blocks](#feature-01-04) | Fold complex sections into expandable summaries. | High | M01-F02 |
| [01.05 Multiple tabs](#feature-01-05) | Edit several workflows without losing canvas position. | Medium | M01-F02 |
| [01.06 Bookmarks](#feature-01-06) | Jump to named sections in a large workflow. | Medium | M01-F02 |
| [01.07 Connection checks](#feature-01-07) | Flag incompatible ports before a workflow runs. | High | M01-F01 |
| [01.08 Automatic mapping](#feature-01-08) | Suggest source fields for destination inputs and show uncertain matches. | High | M01-F01 |
| [01.09 Data on connections](#feature-01-09) | Preview a redacted sample as it passes between steps. | High | M01-F01 |
| [01.10 Health indicators](#feature-01-10) | Highlight missing credentials, invalid mappings and risky writes. | High | M01-F01 |
| [01.11 Reusable groups](#feature-01-11) | Publish versioned blocks that other workflows can adopt. | High | M01-F02 |
| [01.12 Voice commands](#feature-01-12) | Create or modify a draft by speaking instructions. | Medium | M01-F03 |
| [01.13 Live editing](#feature-01-13) | Show collaborators, cursors and simultaneous changes. | Medium | M01-F02 |
| [01.14 Node comments](#feature-01-14) | Mention teammates and resolve discussions at the relevant step. | Medium | M01-F02 |
| [01.15 Business Mode](#feature-01-15) | Switch between business labels and developer configuration. | High | M01-F03 |
| [01.16 Global search](#feature-01-16) | Find nodes, expressions, field names and configuration values. | Medium | M01-F02 |
| [01.17 Cost overlays](#feature-01-17) | Show estimated API and model charges beside each step. | High | M01-F03 |
| [01.18 Generated guidance](#feature-01-18) | Document individual nodes and the complete workflow automatically. | High | M01-F03 |

## Individual feature flows

Each feature below expands its inventory row into a complete interaction. The parent journey links the feature to the module lifecycle.

<a id="feature-01-01"></a>

### Feature 01.01 — Next-step suggestions

**Purpose and actors.** Suggest an appropriate next action while the builder is composing a node chain, ranking candidates by compatible type, port and available data.

**Entry and prerequisites.** Canvas > select an output port or Add next step. The editable draft must have an authorized source node and the current registry.

**Priority and parent journey.** High. [M01-F01](#flow-m01-f01--build-and-configure-draft).

**User and system flow**

1. Select an output port and open suggestions. **System response.** Read its schema and current workspace connector grants to rank available candidates.
2. Inspect candidate operation, input requirements and matching evidence in the picker. **System response.** Mark required accounts and missing mappings, and exclude restricted operations.
3. Choose a candidate and optionally prefill the proposed fields. **System response.** Create a node in the draft and attempt a compatible connection using the selected output port.
4. Review the inserted node and save the draft. **System response.** Revalidate ports and persist the updated revision only when compatible.

```mermaid
flowchart TD
    A["Select output port"] --> B["Rank permitted compatible nodes"]
    B --> C{"Selected candidate still compatible?"}
    C -->|Yes| D["Add node and connection to draft"]
    C -->|No| E["Keep source selected and refresh alternatives"]
```

**Edge cases and recovery**

- **No compatible candidate is installed** Show zero eligible results with the missing connector or schema requirement and allow manual picker search.
- **Registry version changed while picker was open** Refetch candidate contracts, show changed inputs and do not insert an obsolete node.
- **Candidate is selected twice** Prevent duplicate node creation using a mutation ID and retain the first inserted node.

**Acceptance.** Selecting a compatible operation connects it to the exact source port; selecting an incompatible or retired operation leaves the original graph untouched.

<a id="feature-01-02"></a>

### Feature 01.02 — Automatic layout

**Purpose and actors.** Help a builder automatically reorganize position metadata so large workflow branches and joins are legible without changing execution behavior.

**Entry and prerequisites.** Canvas toolbar > Arrange. A loaded graph may have branches, disconnected nodes or fixed blocks.

**Priority and parent journey.** High. [M01-F01](#flow-m01-f01--build-and-configure-draft).

**User and system flow**

1. Choose Arrange and select layout direction. **System response.** Calculate a layout using current node dimensions, branch orientation and pinned positions.
2. Preview the arranged canvas. **System response.** Render a coordinate-only change and show any unresolved overlaps.
3. Accept the arrangement or undo it. **System response.** Commit changed positions to the draft revision or restore the prior coordinates.

```mermaid
flowchart TD
    A["Open canvas Arrange menu"] --> B["Calculate branch and join positions"]
    B --> C{"Layout fits visible nodes?"}
    C -->|Yes| D["Apply coordinates without changing edges"]
    C -->|No| E["Keep original and show unresolved overlaps"]
```

**Edge cases and recovery**

- **A cycle or disconnected component prevents standard arrangement** Place that component separately and indicate incomplete layout without deleting edges.
- **Remote collaborator adds a node while layout is computing** Recalculate on the current revision rather than overwrite their edits.
- **Pinned group overlaps its neighbor** Keep the pinned position and report the collision for manual adjustment.

**Acceptance.** An automatic layout repositions a branched graph, preserves node IDs and graph connections, and can be undone exactly.

<a id="feature-01-03"></a>

### Feature 01.03 — AI completion

**Purpose and actors.** Let the builder describe the desired outcome and preview AI-generated continuation steps from an incomplete graph.

**Entry and prerequisites.** Canvas > Ask AI > Complete draft. AI grant and a usable authorized partial graph are required.

**Priority and parent journey.** High. [M01-F01](#flow-m01-f01--build-and-configure-draft).

**User and system flow**

1. Select a node, branch or whole draft and describe what should happen next. **System response.** Capture the current graph revision and authorized action catalog for the request.
2. Inspect the generated nodes, connections, mappings and assumptions in the diff. **System response.** Validate output structure, mark missing credentials and unsupported actions, and estimate request cost.
3. Accept individual proposed nodes or all compatible changes. **System response.** Merge only accepted changes against the original revision and run graph validation before saving.
4. Continue configuring required accounts and mapping values. **System response.** Keep the result as a draft and direct unresolved configuration to the inspector.

```mermaid
flowchart TD
    A["Describe remaining workflow objective"] --> B["Generate a reviewable node diff"]
    B --> C{"Are proposed nodes valid and authorized?"}
    C -->|Yes| D["Accept selected patch into draft"]
    C -->|No| E["Show assumptions and allow revision"]
```

**Edge cases and recovery**

- **The model invents an unavailable connector or operation** Flag it as unsupported, offer alternatives and refuse to create an invalid executable node.
- **The draft revision changes before acceptance** Show the conflict with the newer revision, refresh the proposed patch or cancel it.
- **Provider response fails or budget is exceeded** Leave the current graph unchanged and offer retry within approved budget.

**Acceptance.** The generated continuation previews an exact graph patch and only explicitly accepted compatible nodes reach the editable draft.

<a id="feature-01-04"></a>

### Feature 01.04 — Collapsible blocks

**Purpose and actors.** Allow the builder to collapse a multi-node section into a compact summary while keeping its boundary connections and validation status visible.

**Entry and prerequisites.** Canvas > select connected nodes > Group. The graph is open for editing and selected nodes share the draft.

**Priority and parent journey.** High. [M01-F02](#flow-m01-f02--organize-and-collaborate).

**User and system flow**

1. Select nodes and choose Collapse into block. **System response.** Check boundaries, preserve stable internal node IDs and derive exterior input/output indicators.
2. Name the block and inspect its collapsed summary. **System response.** Store group and display metadata on the draft and aggregate node health.
3. Expand the block to inspect or edit internal nodes. **System response.** Render original positions and connections, applying changes to their corresponding nodes.

```mermaid
flowchart TD
    A["Select nodes for collapsible section"] --> B["Check group boundary connections"]
    B --> C{"Is grouping structurally valid?"}
    C -->|Yes| D["Collapse section with health summary"]
    C -->|No| E["Keep graph expanded and show issue"]
```

**Edge cases and recovery**

- **A group has cross-boundary links** Preserve every external port and display required links, or refuse the grouping if its ports cannot be represented.
- **A validation error exists inside a collapsed block** Show the block health badge and expand to the affected node on click.
- **A block is expanded on one tab while another tab edits its contents** Use stable group ID and reconcile the latest member nodes without deleting them.

**Acceptance.** Collapse and expand a branch group without changing any executable node or dependency; errors inside the group remain discoverable.

<a id="feature-01-05"></a>

### Feature 01.05 — Multiple tabs

**Purpose and actors.** Enable a builder to open and switch among workflow drafts while retaining viewport, unsaved state and selected node per tab.

**Entry and prerequisites.** Workflow library and canvas tab strip. User must have read or edit permission for each requested workflow.

**Priority and parent journey.** Medium. [M01-F02](#flow-m01-f02--organize-and-collaborate).

**User and system flow**

1. Open another workflow using the library or tab picker. **System response.** Create a tab with its own graph revision, selected node and viewport state.
2. Return to an earlier tab. **System response.** Restore the exact canvas context and display its unsaved-change indicator.
3. Close a dirty tab or navigate away. **System response.** Offer Save, Discard or Cancel, validating the selected draft before commit.
4. Reopen a saved tab after refresh. **System response.** Reload the authorized revision, then restore stored viewport preferences when available.

```mermaid
flowchart TD
    A["Open workflow in new tab"] --> B["Restore each tab canvas state"]
    B --> C{"Close tab with unsaved changes?"}
    C -->|Yes| D["Prompt save discard or cancel"]
    C -->|No| E["Close tab and retain saved view"]
```

**Edge cases and recovery**

- **The user loses project access while a tab is open** Switch the tab to read-blocked mode and avoid returning protected node details; preserve only safe UI context.
- **A second tab changes the same workflow revision** Detect revision conflict at save, compare changes and let the builder reapply their edits.
- **Tab preference is missing after browser restart** Open the latest authorized graph with a default zoom and selection state.

**Acceptance.** Two workflows maintain independent viewport and draft state, and closing a dirty tab never silently discards work.

<a id="feature-01-06"></a>

### Feature 01.06 — Bookmarks

**Purpose and actors.** Provide named canvas landmarks so builders can navigate complex workflows without searching through every step.

**Entry and prerequisites.** Canvas node or group context menu > Add bookmark; existing bookmark panel. Bookmark targets use stable workflow and node IDs.

**Priority and parent journey.** Medium. [M01-F02](#flow-m01-f02--organize-and-collaborate).

**User and system flow**

1. Right-click the selected node or selected group and choose Add bookmark. **System response.** Store a named reference to that target in the draft or personal view metadata.
2. Open the bookmark panel and select a saved label. **System response.** Center the viewport on the target, expanding any collapsed group that contains it.
3. Rename or remove an obsolete bookmark. **System response.** Update only preference metadata, leaving executable graph state unchanged.

```mermaid
flowchart TD
    A["Choose node or group to bookmark"] --> B["Save bookmark reference"]
    B --> C{"Bookmark target available?"}
    C -->|Yes| D["Jump and center on target"]
    C -->|No| E["Offer repair or remove stale bookmark"]
```

**Edge cases and recovery**

- **The referenced node was deleted in a later revision** Mark the bookmark stale and offer retarget or removal.
- **Two bookmarks share a name** Display target context and allow distinct names or targets without replacing either silently.
- **Bookmark resolves outside the current authorized revision** Show no target details and ask the builder to switch to an accessible revision.

**Acceptance.** A bookmarked node remains navigable after rearrangement and a removed node yields an actionable stale bookmark.

<a id="feature-01-07"></a>

### Feature 01.07 — Connection checks

**Purpose and actors.** Prevent graph connections that would violate port, cardinality, control-flow or type constraints before the builder executes or publishes.

**Entry and prerequisites.** Canvas > drag a source connector to a destination input. Both node contracts must be loaded.

**Priority and parent journey.** High. [M01-F01](#flow-m01-f01--build-and-configure-draft).

**User and system flow**

1. Start a connection from an output port. **System response.** Highlight only candidate destination ports allowed by the source output type and control-flow rules.
2. Drop onto a destination and inspect immediate validation. **System response.** Check both port contracts, connection cardinality, cycles and destination input requirements on draft mutation.
3. Fix an incompatible connection or use the suggested conversion node. **System response.** Keep the original graph intact until the corrected connection validates.
4. Save or run validation. **System response.** Persist confirmed edges and attach node-scoped issues to invalid draft state.

```mermaid
flowchart TD
    A["Drag output port to input"] --> B["Check port type and graph rules"]
    B --> C{"Connection permitted?"}
    C -->|Yes| D["Commit edge to draft"]
    C -->|No| E["Reject edge and show correction"]
```

**Edge cases and recovery**

- **Two incoming edges target a single-value input** Reject the additional edge and identify the current connection or permitted merge step.
- **Source schema changes after graph save** Mark the existing edge incompatible in the inspector and require revalidation before publish.
- **A newly drawn connection introduces an unsupported cycle** Prevent the edge and show the path causing the loop.

**Acceptance.** An incompatible or duplicate-cardinality edge cannot be committed, and the user can fix it with a compatible port or explicit transform.

<a id="feature-01-08"></a>

### Feature 01.08 — Automatic mapping

**Purpose and actors.** Suggest field mappings that help the builder translate data schemas between connected steps and review ambiguity explicitly.

**Entry and prerequisites.** Inspector > Mapping > Suggest fields. Source schema or sample and destination input contract are available.

**Priority and parent journey.** High. [M01-F01](#flow-m01-f01--build-and-configure-draft).

**User and system flow**

1. Choose an input field or select Auto-map all. **System response.** Read source paths, destination names, expected types and available sample metadata.
2. Review ranked proposed source-to-target mappings and confidence. **System response.** Mark type coercions, missing required fields and uncertain matches rather than auto-save them.
3. Accept or revise each mapping using the field picker. **System response.** Persist the chosen expression, type-check it and preview its result with redacted sample data.
4. Validate the entire node configuration. **System response.** Flag absent mandatory inputs and invalid paths; save the valid draft mapping.

```mermaid
flowchart TD
    A["Open destination mapping inspector"] --> B["Rank source fields by name and type"]
    B --> C{"Required mapping confirmed and valid?"}
    C -->|Yes| D["Save reviewed field expression"]
    C -->|No| E["Ask builder to change source mapping"]
```

**Edge cases and recovery**

- **Two equally plausible fields map to different meanings** Keep both as candidates, display sample context safely and require selection.
- **A mapped source field is optional or absent on some records** Offer fallback/default or required-field handling; preserve distinction between missing and null.
- **Incompatible source type** Show conversion options or refuse mapping until a type-compatible expression is provided.

**Acceptance.** A suggested mapping is never silently persisted when ambiguous and an accepted mapping validates against the actual target contract.

<a id="feature-01-09"></a>

### Feature 01.09 — Data on connections

**Purpose and actors.** Expose the selected connection's retained sample payload to help builders inspect what one node sends to the next.

**Entry and prerequisites.** Canvas > hover or click an edge > Data preview. The user has access to a redacted test trace or retained authorized execution.

**Priority and parent journey.** High. [M01-F01](#flow-m01-f01--build-and-configure-draft).

**User and system flow**

1. Select the connection and choose its sample run or fixture. **System response.** Resolve the exact source output using stable edge and run IDs, retaining its schema version.
2. Inspect preview fields, counts and the mapping to destination inputs. **System response.** Apply field redaction, summarize large arrays and distinguish missing data from null.
3. Copy an allowed field path into the destination mapping. **System response.** Insert the path into the draft expression and validate against that node contract.

```mermaid
flowchart TD
    A["Open connection data preview"] --> B["Load retained redacted payload"]
    B --> C{"Preview available and permitted?"}
    C -->|Yes| D["Display fields and allow path insertion"]
    C -->|No| E["Show absent data and suggest simulation"]
```

**Edge cases and recovery**

- **No run has produced sample data on this edge** Show empty preview and link to simulate the relevant revision.
- **Sensitive field values exist in the source payload** Mask them consistently and prevent unredacted clipboard or browser response data.
- **Run uses a different graph revision** Label the revision mismatch and do not infer a current edge mapping from an unrelated node ID.

**Acceptance.** Selecting an edge shows authorized retained data for that exact connection and lets the builder map permitted field paths.

<a id="feature-01-10"></a>

### Feature 01.10 — Health indicators

**Purpose and actors.** Show node health badges that communicate configuration blockers and unsafe write warnings before testing or publishing.

**Entry and prerequisites.** Canvas and inspector after a graph is opened or edited. Current connector and credential metadata must be available.

**Priority and parent journey.** High. [M01-F01](#flow-m01-f01--build-and-configure-draft).

**User and system flow**

1. Observe node, edge and workflow health indicators. **System response.** Aggregate missing credential bindings, bad mappings, incompatible ports and sensitive write policies per node.
2. Click a warning or error badge. **System response.** Open the exact issue and its affected field in the inspector with a corrective action.
3. Resolve the credential or mapping issue and revalidate. **System response.** Refresh the validation result and clear only issues that are actually resolved.
4. Proceed to simulation or publish review. **System response.** Block required validation errors and show warnings that require acknowledgement or approval.

```mermaid
flowchart TD
    A["Open canvas validation overview"] --> B["Evaluate node mappings and bindings"]
    B --> C{"Blocking issue present?"}
    C -->|Yes| D["Keep draft blocked and open affected setting"]
    C -->|No| E["Show ready state with any warnings"]
```

**Edge cases and recovery**

- **Credential expires after last successful validation** Invalidate the prior health result, mark the account stale and require fresh binding validation.
- **Health check service is unavailable** Use an explicit Unknown health state and prevent unverified publication where required.
- **Collapsed block contains an unhealthy node** Show aggregated issue count and allow drill-through to that node.

**Acceptance.** A missing account makes its dependent node visibly unhealthy, publication is blocked, and repairing the exact issue clears the blocker.

<a id="feature-01-11"></a>

### Feature 01.11 — Reusable groups

**Purpose and actors.** Allow builders to publish reusable groups of workflow steps as versioned blocks and insert pinned versions into other drafts.

**Entry and prerequisites.** Canvas > Group > Save reusable block; block library. The group must have compatible input/output contracts and owner authorization.

**Priority and parent journey.** High. [M01-F02](#flow-m01-f02--organize-and-collaborate).

**User and system flow**

1. Select a reusable section and define its name, inputs, outputs and configuration slots. **System response.** Validate the boundary contract, remove protected credentials from the exported definition and create a block draft.
2. Publish the block and inspect the assigned version. **System response.** Freeze immutable internal graph and dependency versions and expose it to authorized project users.
3. Open another workflow and insert the block from the library. **System response.** Pin the exact block version, attach local bindings and validate its declared input/output contract.
4. Review a newer version and choose whether to upgrade. **System response.** Preview dependency and contract changes; preserve all existing pinned consumers until they accept a compatible upgrade.

```mermaid
flowchart TD
    A["Define reusable group boundary"] --> B["Validate and pin block version"]
    B --> C{"Version compatible with destination graph?"}
    C -->|Yes| D["Insert pinned block and configure inputs"]
    C -->|No| E["Display required interface or dependency fixes"]
```

**Edge cases and recovery**

- **A selected block contains workspace-specific secret values** Reject secret embedding, require connection slots and keep the block draft unpublished.
- **A new block version changes an input type** Warn existing consumers; require manual review and mapping changes before upgrade.
- **The user cannot read a private block** Do not list it or allow direct ID insertion from an unauthorized workflow.

**Acceptance.** Publishing block v2 neither changes a workflow pinned to v1 nor exposes its credentials; inserting v2 validates its explicit ports.

<a id="feature-01-12"></a>

### Feature 01.12 — Voice commands

**Purpose and actors.** Allow business reviewers and builders to speak a workflow requirement and create a reviewable draft edit from the transcript.

**Entry and prerequisites.** Canvas or Business Mode > microphone command. Browser microphone permission and approved AI service are available.

**Priority and parent journey.** Medium. [M01-F03](#flow-m01-f03--business-review-and-publish).

**User and system flow**

1. Press Record, describe the desired change and stop recording. **System response.** Capture audio with clear recording state and transcribe the instruction through the authorized service.
2. Review and correct the transcript before generating a proposal. **System response.** Mark uncertain words and associate the confirmed text with the selected workflow context.
3. Generate a suggested graph patch and inspect its highlighted operations. **System response.** Validate proposed changes against available permissions and node contracts.
4. Accept or reject the patch. **System response.** Apply approved changes only to the draft revision, preserving current deployment.

```mermaid
flowchart TD
    A["Record spoken requirement"] --> B["Review transcript and proposed graph patch"]
    B --> C{"Transcript and patch accepted?"}
    C -->|Yes| D["Apply approved draft changes"]
    C -->|No| E["Keep draft unchanged and allow correction"]
```

**Edge cases and recovery**

- **Microphone permission is denied** Display the permission state and provide a typed-command alternative.
- **Transcription is incomplete or uncertain** Highlight unresolved words and require confirmation rather than guessing an action.
- **The user cancels while recording or generation is active** Stop capture or cancel the request and prevent delayed patch application.

**Acceptance.** A corrected spoken command produces an editable proposal, and rejection or ambiguous transcription leaves the draft unchanged.

<a id="feature-01-13"></a>

### Feature 01.13 — Live editing

**Purpose and actors.** Support simultaneous editors by showing active collaborators and handling remote node mutations and revision conflicts safely.

**Entry and prerequisites.** Canvas when multiple authorized users open the same editable workflow. Collaboration connection and stable draft revision are prerequisites.

**Priority and parent journey.** Medium. [M01-F02](#flow-m01-f02--organize-and-collaborate).

**User and system flow**

1. Open a shared draft and inspect collaborator presence. **System response.** Join the authorized revision channel and render collaborator names, selections and cursor positions.
2. Modify a node or edge while another editor works elsewhere. **System response.** Send a scoped mutation with base revision; merge independent node changes and broadcast committed state.
3. Review a concurrent edit to the same node. **System response.** Show a conflict diff of local and remote values instead of overwriting a committed change.
4. Resolve the conflict and save. **System response.** Accept chosen values on the latest revision, then refresh validation and notify connected collaborators.

```mermaid
flowchart TD
    A["Open shared workflow and presence"] --> B["Submit revision-aware graph mutation"]
    B --> C{"Concurrent edit compatible?"}
    C -->|Yes| D["Merge and broadcast new revision"]
    C -->|No| E["Show conflict and choose current values"]
```

**Edge cases and recovery**

- **The collaboration connection drops mid-edit** Keep a local pending-change indicator and reconcile against the current revision upon reconnection.
- **Two collaborators edit the same field at once** Return a conflict with both versions and require explicit resolution.
- **A member's permission is revoked during a session** Terminate their collaboration channel and reject further mutations.

**Acceptance.** Two users can safely edit different nodes and see each other; conflicting changes to the same node require a deliberate resolution.

<a id="feature-01-14"></a>

### Feature 01.14 — Node comments

**Purpose and actors.** Let workflow reviewers attach contextual conversations to nodes, mention teammates and resolve issues without modifying executable configuration.

**Entry and prerequisites.** Canvas > selected node > Comments. User has workflow read access and permission to create or resolve discussions.

**Priority and parent journey.** Medium. [M01-F02](#flow-m01-f02--organize-and-collaborate).

**User and system flow**

1. Create a comment at the selected node and mention an authorized teammate. **System response.** Attach thread to stable node ID and current revision, validate mention recipients and generate permitted notification.
2. Open the thread, respond and review referenced node context. **System response.** Retrieve authorized comments in order and focus the node, preserving the revision reference.
3. Resolve or reopen the thread after addressing feedback. **System response.** Persist resolution state and actor, keeping prior messages and audit details available.

```mermaid
flowchart TD
    A["Open node comments"] --> B["Post and notify granted members"]
    B --> C{"Review thread addressed?"}
    C -->|Yes| D["Resolve with actor and timestamp"]
    C -->|No| E["Keep discussion open or reply"]
```

**Edge cases and recovery**

- **The mentioned user lacks workflow access** Reject that mention or offer an authorized recipient; do not leak node content through a notification.
- **The referenced node is deleted** Keep the thread attached to its historical node ID and show orphaned status for review.
- **Two reviewers resolve and reopen simultaneously** Apply thread revision checks and refresh to the latest committed state.

**Acceptance.** The node has a visible resolved discussion history and unauthorized users never receive its contents.

<a id="feature-01-15"></a>

### Feature 01.15 — Business Mode

**Purpose and actors.** Provide a business-friendly presentation of the same draft so reviewers can understand outcomes without changing technical configuration.

**Entry and prerequisites.** Editor > Business/Developer mode toggle. Workflow revision is loaded; user must have authorized visibility.

**Priority and parent journey.** High. [M01-F03](#flow-m01-f03--business-review-and-publish).

**User and system flow**

1. Toggle to Business Mode and inspect high-level step labels. **System response.** Render plain-language roles, conditions and outcome summaries derived from the same underlying node IDs.
2. Click a business step to review its description, ownership and outcome. **System response.** Resolve the technical node while redacting fields outside the viewer grant.
3. Switch back to Developer Mode or request an allowed change. **System response.** Restore detailed node, edge and inspector views with the same draft selection and revision checksum.

```mermaid
flowchart TD
    A["Load current graph revision"] --> B["Switch to business labels"]
    B --> C{"Developer detail requested and permitted?"}
    C -->|Yes| D["Open corresponding technical node"]
    C -->|No| E["Keep permitted business summary"]
```

**Edge cases and recovery**

- **A node lacks a configured business label** Use a generated or generic reviewed label and indicate missing description without changing node execution.
- **A business reviewer cannot inspect technical credential settings** Show allowed summary while excluding protected configuration fields.
- **A draft changes in another editor** Refresh both modes to the same revision and mark prior review stale.

**Acceptance.** Toggling modes changes representation while node IDs and executable graph checksum remain identical.

<a id="feature-01-16"></a>

### Feature 01.16 — Global search

**Purpose and actors.** Enable global discovery of accessible nodes, expressions, fields and configuration references across a workflow or permitted project scope.

**Entry and prerequisites.** Editor search box. The selected search scope and user grant determine indexed content.

**Priority and parent journey.** Medium. [M01-F02](#flow-m01-f02--organize-and-collaborate).

**User and system flow**

1. Enter node name, expression fragment or field path and select the search scope. **System response.** Query an authorization-filtered index and categorize matching node and field references.
2. Inspect highlighted results and choose one. **System response.** Navigate to the exact graph revision, node and inspector field while preserving redaction.
3. Refine the query or clear search. **System response.** Update results with new filters and restore editor context without mutating the workflow.

```mermaid
flowchart TD
    A["Enter node or configuration query"] --> B["Search accessible indexed fields"]
    B --> C{"Matching reference accessible?"}
    C -->|Yes| D["Jump to node and highlight match"]
    C -->|No| E["Show no results or refine query"]
```

**Edge cases and recovery**

- **Secret-bearing values occur in configuration** Exclude or mask them in indexing, previews and highlights.
- **A target node was removed after search results loaded** Refresh results and show stale-target feedback without opening another node by mistake.
- **Query spans inaccessible projects** Filter those results server-side even when the user types a known identifier.

**Acceptance.** Searching by an allowed expression locates its exact inspector field, while protected values and inaccessible projects cannot be discovered.

<a id="feature-01-17"></a>

### Feature 01.17 — Cost overlays

**Purpose and actors.** Let reviewers inspect estimated model, API and connector costs on each step and compare total workflow cost assumptions before deployment.

**Entry and prerequisites.** Canvas > Cost overlays. Current graph revision, model pricing and connector usage estimates are available where known.

**Priority and parent journey.** High. [M01-F03](#flow-m01-f03--business-review-and-publish).

**User and system flow**

1. Enable the cost overlay and enter expected run volume or sample workload. **System response.** Calculate per-step estimates with pinned operation versions, conditional paths and pricing source timestamps.
2. Inspect individual step cost cards and path totals. **System response.** Explain units, variable inputs, branch assumptions, currency and missing price data.
3. Modify a workload assumption and recalculate. **System response.** Update the estimate without changing runtime graph; compare previous scenario side-by-side.
4. Review estimated cost during publication. **System response.** Associate accepted assumptions with that reviewed draft and defer enforceable budget limits to Modules 02 and 25.

```mermaid
flowchart TD
    A["Enable estimates on graph"] --> B["Calculate operation and path costs"]
    B --> C{"Pricing and volume known?"}
    C -->|Yes| D["Show per-step and total estimate"]
    C -->|No| E["Mark unknown cost and request assumptions"]
```

**Edge cases and recovery**

- **No verified price exists for an operation** Display Unknown rather than zero; exclude it from a complete-total claim.
- **A dynamic loop or branch volume is unpredictable** Show a range with explicit worst-case or selected scenario assumptions.
- **Rates change after earlier estimate** Show pricing timestamp and recalculate before release review.

**Acceptance.** Step overlays reconcile with the displayed total for the selected scenario and visibly distinguish unknown costs from free operations.

<a id="feature-01-18"></a>

### Feature 01.18 — Generated guidance

**Purpose and actors.** Generate editable business and developer guidance from the pinned draft, including node intent, dependencies and assumptions.

**Entry and prerequisites.** Editor > Documentation or node inspector > Generate guide. User has graph access and approved AI generation capability.

**Priority and parent journey.** High. [M01-F03](#flow-m01-f03--business-review-and-publish).

**User and system flow**

1. Choose a workflow-level guide or selected node explanation. **System response.** Collect only permitted graph metadata, node contracts and sanitized user-provided descriptions.
2. Review generated inputs, outputs, expected branches and required accounts alongside its cited revision. **System response.** Validate references to current graph IDs and flag missing account or ambiguous behavior rather than inventing detail.
3. Edit and accept guidance. **System response.** Store approved text against the workflow revision or node ID without modifying the graph.
4. Regenerate or compare after a workflow change. **System response.** Show the previous guide as stale and preserve authored edits until new text is accepted.

```mermaid
flowchart TD
    A["Choose workflow or node guide"] --> B["Generate revision-specific documentation"]
    B --> C{"References accurate and accepted?"}
    C -->|Yes| D["Attach reviewed documentation"]
    C -->|No| E["Keep original guide and edit proposal"]
```

**Edge cases and recovery**

- **A model describes an operation absent from the draft** Mark the statement unsupported and require correction before accepting guidance.
- **Reviewer changes the workflow during generation** Label the generated guide with its source revision and offer fresh generation.
- **Documentation would include secret or restricted payload details** Redact those fields before AI request and output display.

**Acceptance.** The approved guide references existing nodes and required accounts for the exact revision, and becomes stale when behavior changes.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M01-F01 — Build and configure draft

![Functional flow diagram and primary screen wireframe for Build and configure draft](../assets/m01-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Workflow library | Choose New, name workflow. | Create revisioned graph in project; open empty canvas with trigger placeholder. |
| 2. Canvas | Add trigger/action, accept next-step or AI suggestion, connect ports. | Instantiate pinned node type and validate port types; keep suggestions as drafts. |
| 3. Inspector | Map input fields, select credentials and inspect redacted samples. | Validate schemas and grants; show unknown mappings and health at affected node. |
| 4. Validation | Auto-layout, fix issues, save and validate. | Persist revision with optimistic concurrency, send saved revision to Simulation Lab. |

### Error and alternate path

- **Condition:** Invalid ports, missing credentials or stale revision.
- **Recovery:** Keep unsaved graph, show exact errors or current revision diff and revalidate after repair.

**Acceptance check.** A two-branch graph saves after a bad port is removed, and a simulation opens against its saved revision.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |
| GET /v1/workspaces/{workspace_id}/node-types | List node types |
| GET /v1/workspaces/{workspace_id}/node-bindings | List node bindings |
| GET /v1/workspaces/{workspace_id}/connector-versions | List connector versions |

**Related target entities:** workflows, node_types, node_bindings, connector_versions.

**Feature groups covered** — 01.01, 01.02, 01.03, 01.07, 01.08, 01.09, 01.10.

## Flow M01-F02 — Organize and collaborate

![Functional flow diagram and primary screen wireframe for Organize and collaborate](../assets/m01-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Canvas workspace | Open several drafts and use search/bookmarks. | Keep per-tab viewport and active node; filter results to grants. |
| 2. Canvas workspace | Collapse steps and create reusable group. | Validate boundary ports, save a versioned block with inputs and outputs. |
| 3. Comments | Mention a teammate and review live edits. | Associate comments with stable nodes, revision and collaborator scope. |
| 4. Blocks | Insert pinned block, resolve discussion. | Revalidate bindings and record resolution; retain prior revision. |

### Error and alternate path

- **Condition:** Concurrent edit or incompatible reusable block.
- **Recovery:** Offer revision conflict or dependency diff; manually resolve before saving.

**Acceptance check.** Tabs retain state and collaborators cannot silently overwrite each other's edits.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/validate | Check a draft |
| GET /v1/workspaces/{workspace_id}/workflow-comments | List workflow comments |
| POST /v1/workspaces/{workspace_id}/workflow-comments | Create workflow comment |
| PATCH /v1/workspaces/{workspace_id}/workflow-comments/{id} | Update workflow comment |
| GET /v1/workspaces/{workspace_id}/folders | List folders |
| POST /v1/workspaces/{workspace_id}/folders | Create folder |
| PATCH /v1/workspaces/{workspace_id}/folders/{id} | Update folder |
| GET /v1/workspaces/{workspace_id}/versions | List versions |

**Related target entities:** workflows, workflow_comments, folders, workflow_versions.

**Feature groups covered** — 01.04, 01.05, 01.06, 01.11, 01.13, 01.14, 01.16.

## Flow M01-F03 — Business review and publish

![Functional flow diagram and primary screen wireframe for Business review and publish](../assets/m01-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Business Mode | Switch labels; propose edit with voice. | Display same node IDs; convert speech into a reviewable change with ambiguity markers. |
| 2. Cost overview | Inspect estimated charges and generated instructions. | Calculate pinned-graph estimate, mark missing prices, attach guide to revision. |
| 3. Publish review | Run required simulations and request approval. | Bind test result and review to graph checksum, enforce project policy. |
| 4. Publish review | Publish approved revision, choose environment. | Create immutable version; hand off to deployment and trigger activation. |

### Error and alternate path

- **Condition:** Graph changes after approval or test failure.
- **Recovery:** Invalidate stale review and require a fresh passing test; existing deployment stays active.

**Acceptance check.** Both views reference the same graph checksum and changed version requires a new review.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/workflows | List workflows |
| POST /v1/workspaces/{workspace_id}/workflows | Create workflow |
| PATCH /v1/workspaces/{workspace_id}/workflows/{id} | Update workflow |
| POST /v1/workspaces/{workspace_id}/workflows/{id}/publish | Publish a revision |
| GET /v1/workspaces/{workspace_id}/versions | List versions |
| GET /v1/workspaces/{workspace_id}/reviews | List reviews |
| POST /v1/workspaces/{workspace_id}/reviews | Create review |
| GET /v1/workspaces/{workspace_id}/deployments | List deployments |
| POST /v1/workspaces/{workspace_id}/deployments | Create deployment |
| PATCH /v1/workspaces/{workspace_id}/deployments/{id} | Update deployment |

**Related target entities:** workflows, reviews, deployments, workflow_versions.

**Feature groups covered** — 01.12, 01.15, 01.17, 01.18.

## Rules, state and acceptance

- Business Mode and voice suggestions edit the same graph. Published versions pin node contracts and credential references. Graph layout is editor metadata.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M01-F01 — A two-branch graph saves after a bad port is removed, and a simulation opens against its saved revision.
- [ ] M01-F02 — Tabs retain state and collaborators cannot silently overwrite each other's edits.
- [ ] M01-F03 — Both views reference the same graph checksum and changed version requires a new review.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 4](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 04 Workflow authoring, 05 Reviews & deployment, 06 Connector registry & SDK, 13 AI gateway & generation, 16 Testing & migration assistant, 18 Metering, analytics & audit.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
