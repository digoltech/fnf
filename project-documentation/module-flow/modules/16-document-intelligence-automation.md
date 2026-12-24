# 16. Document intelligence & automation

**Planned release:** R2  |  **Module priority:** Very High  |  **Feature groups:** 8

Convert documents into structured records and generate approved files from business data. Route uncertain values to a person before they affect another system.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Document builder, reviewer, operator, department manager |
| Entry point | Workspace > Documents / Editor > Document node |
| Prerequisites | Authorized file, project storage, approved extraction model and templates |
| Lifecycle | Received → Validated → Processing → Review → Approved/Rejected → Exported |
| Relevant sprint tasks | 4.6–4.7,5.3–5.4 |
| Current repository baseline | No file or document APIs in starter. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [01. Visual workflow builder](./01-visual-workflow-builder.md), [03. AI workflow builder & assistant](./03-ai-workflow-builder-assistant.md), [06. Credentials & security](./06-credentials-security.md), [12. Workflow simulation & testing lab](./12-workflow-simulation-testing-lab.md), [14. Human tasks & approvals](./14-human-tasks-approvals.md), [21. Data synchronization & migration](./21-data-synchronization-migration.md), [27. Industry automation solutions](./27-industry-automation-solutions.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

An authorized builder or document operator enters Documents, uploads or chooses a permitted object, and configures transformation, extraction, or generation. Sensitive or uncertain extracted fields and generated artifacts enter review before delivery or downstream action.

```mermaid
flowchart TD
    A["Choose authorized input files or dataset"] --> B["Validate intake, set operation and output schema"]
    B --> C{"Input and extracted or generated output valid for automatic path?"}
    C -->|Yes| D["Produce approved structured record or final artifact"]
    C -->|No| E["Route invalid or uncertain fields to review and repair"]
    E --> B
    D --> F["Record human decision and downstream delivery or signature state"]
    F --> G["Inspect scoped result, evidence and completion report"]
```

Intake and extraction (16.01–16.04) produce scoped document jobs and records. Confidence review (16.05) gates uncertain output. Approved templates and batch production (16.06–16.07) create versioned per-record artifacts. Signatures (16.08) sends approved artifacts to configured provider; verified result is passed into workflow/runtime with delivery state distinct from document generation.

The grouped journeys below provide the screen wireframes and domain handoffs. Each feature is detailed separately after the feature coverage table.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [16.01 PDF operations](#feature-16-01) | Merge, split and compress PDFs. Convert documents between PDF and spreadsheet formats and export Word files to PDF. | High | M16-F01 |
| [16.02 Recognition](#feature-16-02) | Extract text from scanned images with OCR, recover table structure and recognize QR codes and barcodes. | High | M16-F01 |
| [16.03 Document checks](#feature-16-03) | Classify files, compare versions and detect duplicate documents. Flag missing information against business rules. | High | M16-F01 |
| [16.04 Structured extraction](#feature-16-04) | Extract invoice and purchase order fields, résumé details, bank statement records and form responses. Summarize contracts. | High | M16-F01 |
| [16.05 Confidence review](#feature-16-05) | Attach confidence and source location to extracted values. Let reviewers correct uncertain fields before continuing. | High | M16-F02 |
| [16.06 Templates](#feature-16-06) | Generate invoices, quotations, offer letters, certificates, salary slips, agreements and reports using approved dynamic templates. | High | M16-F03 |
| [16.07 Batch production](#feature-16-07) | Merge a dataset into individual documents, validate each result, deliver files and generate a completion report. | High | M16-F03 |
| [16.08 Signatures](#feature-16-08) | Send approved documents to an electronic signature provider and track pending, signed or declined requests. | Medium | M16-F03 |

## Individual feature flows

<a id="feature-16-01"></a>

### Feature 16.01 — PDF operations

**Purpose and scope.** Merge, split and compress PDFs. Convert documents between PDF and spreadsheet formats and export Word files to PDF.

**Actor, entry and prerequisites.** Document operator opens Documents > Operations with authorized file refs and required output formats supported by converter.

**Priority and parent journey.** High, M16-F01.

**User-side flow**

1. **Upload/select PDF, spreadsheet or Word document.** Intake validates type, size, scan and checksum, displays sanitized filename and page/worksheet count.
2. **Choose merge, split, compress or supported conversion; set ranges/order/output format.** Operation editor previews range count and output settings, flags unsupported encrypted files or invalid ranges.
3. **Run preview or confirm processing.** Isolated bounded job creates new artifact reference while retaining original, and reports conversion errors and document count.
4. **Inspect output and download or map into workflow.** Validate artifact permission, show completed result and source-to-output relationship.

```mermaid
flowchart TD
    A["Choose permitted document inputs"] --> B["Set merge split compress or conversion options"]
    B --> C{"Input and requested operation supported?"}
    C -->|Yes| D["Run bounded converter and store output artifact"]
    C -->|No| E["Show invalid range or unsupported file"]
    E --> B
    D --> F["Preview approved output and bind result"]
```

**System behavior and state.** Store scoped original/output refs, checksums, operation parameters and job ID. Converter runs with bounded limits and no unintended external network; outputs undergo safety/format validation.

**Edge cases and recovery**

- PDF has password protection or invalid structure. Reject or request authorized unlocked input without attempting bypass.
- Selected split page outside actual range or converted output exceeds configured size. Validate before dispatch or mark bounded failure and preserve original unchanged.

**Acceptance check.** Merge two valid PDFs in chosen order, split a specified page range and produce a downloadable distinct artifact; reject invalid range with no original mutation.

<a id="feature-16-02"></a>

### Feature 16.02 — Recognition

**Purpose and scope.** Extract text from scanned images with OCR, recover table structure and recognize QR codes and barcodes.

**Actor, entry and prerequisites.** Document processor opens Documents > Recognition on an approved stored image or scanned PDF with page selection and allowed recognition provider.

**Priority and parent journey.** High, M16-F01.

**User-side flow**

1. **Select OCR text, table structure, QR/barcode recognition and relevant page/image range.** Preview scan quality, supported formats and expected jobs.
2. **Choose language hints and recognition output.** Validate options and run bounded recognition on approved page range only.
3. **Inspect text, table cells and detected codes with source bounding boxes.** Display confidence and per-page errors; code content remains plain text without auto-following URL.
4. **Confirm result or flag pages for review.** Store structured OCR result and provenance, rerun requested pages only while preserving original recognition output.

```mermaid
flowchart TD
    A["Choose scan pages and recognition mode"] --> B["Run OCR with approved language and options"]
    B --> C{"Text, cells and code result usable?"}
    C -->|Yes| D["Save recognized output with source location"]
    C -->|No| E["Flag low quality page for rescan or review"]
    E --> B
    D --> F["Bind permitted recognition output to workflow"]
```

**System behavior and state.** Recognition result stores page and bounding boxes, confidence, engine/version, redacted output and object reference. Decode code payload without executing or navigating to content.

**Edge cases and recovery**

- Blurred scan produces unreadable characters or missing table rows. Show low-confidence regions and request rescan/manual correction.
- QR contains executable-looking URL or malformed payload. Show inert decoded string and validation warning, never visit automatically.

**Acceptance check.** Scanned invoice returns text and cell coordinates plus any barcode, identifies uncertain area and permits review without modifying source.

<a id="feature-16-03"></a>

### Feature 16.03 — Document checks

**Purpose and scope.** Classify files, compare versions and detect duplicate documents. Flag missing information against business rules.

**Actor, entry and prerequisites.** Reviewer or processor enters Documents > Checks after intake. File provenance, classification/rules and authorized comparison candidate required.

**Priority and parent journey.** High, M16-F01.

**User-side flow**

1. **Choose classification, compare two versions or duplicate detection.** Load approved labels and permitted candidate refs with hash and metadata comparison.
2. **Select business completeness rules for detected document type.** Validate rule version and show required fields/check criteria before running.
3. **Run checks and inspect classification, changed sections, duplicate candidates or missing data.** Store rule evidence and reason codes separately from final reviewer decision.
4. **Confirm correct classification or route discrepancy to review.** Update record classification only where authorized; duplicate detection labels candidate without deleting original object.

```mermaid
flowchart TD
    A["Select document check and comparison candidates"] --> B["Run classification and completeness rules"]
    B --> C{"Checks and version matches acceptable?"}
    C -->|Yes| D["Confirm scoped labels and validation outcome"]
    C -->|No| E["Route duplicate uncertain type or missing data to review"]
    E --> B
    D --> F["Pass validated record to extraction or correction"]
```

**System behavior and state.** Keep original checksums and revision lineage. Persist classification candidate, rule version, confidence and detected differences as results that may be approved or corrected.

**Edge cases and recovery**

- Two files have same filename but different content. Compare authorized hashes/content evidence and show distinct documents, not exact duplicate.
- Rules conflict with predicted document class. Mark unresolved and require reviewer to select type/rule before accepting.

**Acceptance check.** Duplicate exact-content file is flagged with evidence, changed version shows differences and missing required field is routed to review.

<a id="feature-16-04"></a>

### Feature 16.04 — Structured extraction

**Purpose and scope.** Extract invoice and purchase order fields, résumé details, bank statement records and form responses. Summarize contracts.

**Actor, entry and prerequisites.** Builder or document processor enters Documents > Extract using approved invoice, PO, résumé, statement, form or contract summary schema. Authorized file and extraction provider required.

**Priority and parent journey.** High, M16-F01.

**User-side flow**

1. **Choose extraction schema and fields, page range and permitted summary output.** Preview expected keys, data types and required evidence fields.
2. **Run extraction and view schema-constrained result.** Record model/job version, structured fields, source page/coordinates/confidence and validation status.
3. **Inspect rows or summary alongside source.** Highlight invalid dates/amounts, missing required values and uncertain claims with exact source references.
4. **Confirm high-confidence validated records or route uncertain fields to review.** Save immutable proposed extraction and review tasks; only approved valid record passes downstream.

```mermaid
flowchart TD
    A["Choose document type and field schema"] --> B["Generate structured candidate and evidence"]
    B --> C{"Required typed fields and confidence policy pass?"}
    C -->|Yes| D["Store eligible approved output record"]
    C -->|No| E["Create review item for missing or uncertain field"]
    E --> B
    D --> F["Expose structured output and provenance"]
```

**System behavior and state.** Proposed schema version, file checksum, model metadata and immutable field candidates underpin extraction. Validation and confidence policy decide review; no undocumented guess fills required values.

**Edge cases and recovery**

- Invoice currency/amount or statement balance cannot be validated. Mark failed validation and hold record from downstream accounting.
- Contract summary or résumé detail lacks reliable source span. Mark unsupported/uncertain and prompt reviewer rather than fabricate fields.

**Acceptance check.** Invoice extraction returns supplier, number, totals and source references; invalid amount/low-confidence item becomes review task and does not write to live destination.

<a id="feature-16-05"></a>

### Feature 16.05 — Confidence review

**Purpose and scope.** Attach confidence and source location to extracted values. Let reviewers correct uncertain fields before continuing.

**Actor, entry and prerequisites.** Authorized reviewer opens Documents > Review queue for a pending extraction. They must have assignment and source/field-level evidence access.

**Priority and parent journey.** High, M16-F02.

**User-side flow**

1. **Select review item and inspect source with highlighted low-confidence field.** Show sanitized extracted value, confidence, validation error and page location.
2. **Enter corrected value and reason or mark unreadable/missing.** Validate type/range/rules and retain original suggestion independently.
3. **Choose approve, reject or return for additional evidence after reviewing required fields.** Decision is enabled only when schema and policy permit outcome.
4. **Submit and inspect downstream status.** Persist reviewer identity/time, original and corrected values, decision ID and emit approved output once to waiting workflow.

```mermaid
flowchart TD
    A["Open assigned low confidence item"] --> B["Inspect highlighted source and correct values"]
    B --> C{"Required fields validate and reviewer authorized?"}
    C -->|Yes| D["Persist approval and emit corrected record"]
    C -->|No| E["Keep pending or reject with rationale"]
    E --> B
    D --> F["Show downstream transfer result and decision history"]
```

**System behavior and state.** Review entity references exact extraction candidate and immutable source version; compare-and-set decision stores audit details and logical output event key.

**Edge cases and recovery**

- Reviewer cannot access original file or key evidence. Hide restricted fields, prevent approval requiring them and route to eligible reviewer.
- Another reviewer completed the item first. Return current decision, avoid overwriting correction and don't emit again.

**Acceptance check.** Correct uncertain invoice amount against source, preserve original suggestion and reason, and ensure only approved valid record reaches downstream workflow.

<a id="feature-16-06"></a>

### Feature 16.06 — Templates

**Purpose and scope.** Generate invoices, quotations, offer letters, certificates, salary slips, agreements and reports using approved dynamic templates.

**Actor, entry and prerequisites.** Document designer opens Documents > Templates with approved template library and declared source schema. Authority to create template revision required.

**Priority and parent journey.** High, M16-F03.

**User-side flow**

1. **Choose invoice, quotation, offer, certificate, salary slip, agreement or report template.** Editor displays allowed layout assets, required dynamic variables and current review/version state.
2. **Map placeholders to typed record fields and formatting/locale.** Validate required mapping, formatting types and approved assets; show unresolved placeholders.
3. **Preview using synthetic or approved sample.** Renderer generates preview with pagination check, highlights overflow or missing variables, retains draft state.
4. **Submit for review and publish approved digest.** Store immutable template version and variable schema and expose it to generation actions.

```mermaid
flowchart TD
    A["Choose approved document layout"] --> B["Map variables and preview sample"]
    B --> C{"Variables and layout validation pass?"}
    C -->|Yes| D["Publish reviewed template version"]
    C -->|No| E["Correct missing variable or overflow"]
    E --> B
    D --> F["Select pinned template for generation"]
```

**System behavior and state.** Store template revision, allowed resources, field mappings and renderer metadata. Generation uses approved version digest with typed input schema and bounded render context.

**Edge cases and recovery**

- Required salary slip or agreement variable missing. Block valid generation rather than rendering raw placeholder.
- Template contains untrusted external resource or overflow. Prevent unsafe render, show layout issue and require approved local resource/correction.

**Acceptance check.** Approved invoice template renders preview with formatted totals and all placeholders resolved; changed template becomes new reviewable version.

<a id="feature-16-07"></a>

### Feature 16.07 — Batch production

**Purpose and scope.** Merge a dataset into individual documents, validate each result, deliver files and generate a completion report.

**Actor, entry and prerequisites.** Operator opens Documents > Batch production using approved template version and a dataset with authorized recipients/destinations.

**Priority and parent journey.** High, M16-F03.

**User-side flow**

1. **Choose dataset and map record keys to template values.** Preview per-row validation, recipient/destination and estimated count; exclude unsupported rows with reason.
2. **Generate sample and confirm batch.** Pin template and dataset revision, create unique per-record job IDs and show queued/generated/failed counts.
3. **Review generated files and approve eligible outputs if required.** Each artifact has checksum, matched row and approval state; failed or missing fields remain held.
4. **Choose authorized delivery and completion report.** Send approved outputs once by operation key, report generated, delivered, pending and failed separately with retry controls.

```mermaid
flowchart TD
    A["Select template and dataset rows"] --> B["Preview variable mappings and recipient sample"]
    B --> C{"Rows and sample pass validation?"}
    C -->|Yes| D["Generate idempotent per record documents"]
    C -->|No| E["Correct invalid rows or template mapping"]
    E --> B
    D --> F["Review and deliver approved files with report"]
```

**System behavior and state.** Batch stores immutable template/dataset refs and per-record logical job/delivery identities. Output checksum, approval state and actual delivery receipt maintain reconciliation.

**Edge cases and recovery**

- One row lacks email or required field. Isolate invalid row and show reason; valid records proceed only under configured batch policy.
- Partial delivery response uncertain or batch interrupted. Reconcile per-record status using provider receipt and retry only eligible unresolved jobs.

**Acceptance check.** Batch with five valid rows and one invalid row generates five distinct artifacts, reports invalid row and prevents duplicate delivery on restart.

<a id="feature-16-08"></a>

### Feature 16.08 — Signatures

**Purpose and scope.** Send approved documents to an electronic signature provider and track pending, signed or declined requests.

**Actor, entry and prerequisites.** Authorized operator opens approved generated artifact > Signature request. Configured e-sign provider and authorized signer list required.

**Priority and parent journey.** Medium, M16-F03.

**User-side flow**

1. **Select approved exact artifact, signers, signing order and required fields/positions.** Preview signing request and validate recipients, roles and field coordinates.
2. **Review signer consent/permissions and confirm Send.** Create pending external signature request using stable operation key; show provider acknowledgement only if verified.
3. **Monitor request detail and refresh verified events.** Show each pending, signed or declined signer and overall state, with permitted audit evidence.
4. **Download completed signed artifact or resolve decline/expiry.** Verify provider status and signed object ref, block completion until required signers satisfy policy and hand actual result to workflow.

```mermaid
flowchart TD
    A["Select approved artifact and required signers"] --> B["Review signer configuration and send request"]
    B --> C{"All required verified signatures received?"}
    C -->|Yes| D["Store final signed artifact and completed status"]
    C -->|No| E["Show pending declined or expired request"]
    E --> B
    D --> F["Emit verified completion to waiting workflow"]
```

**System behavior and state.** Proposed signature integration stores artifact checksum, signer policy, provider request ID and unique verified events. Delivery and signing statuses remain separate and idempotent.

**Edge cases and recovery**

- Provider times out after send. Reconcile by operation reference before retry to avoid duplicate signature requests.
- Invalid/replayed callback or declined signer. Verify signature and event identity, retain pending/declined state and prevent false completed result.

**Acceptance check.** Send one approved artifact to two required signers, expose per-signer statuses and release signed output only after verified completion.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M16-F01 — Receive, prepare and extract documents

![Functional flow diagram and primary screen wireframe for Receive, prepare and extract documents](../assets/m16-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Documents intake | Upload authorized file or select project file. | Validate type/size, scan, checksum and store scoped object reference; detect duplicate file/version. |
| 2. Operations | Choose merge/split/compress/convert or OCR with page ranges. | Create bounded document job and isolate processing; preserve original and generated artifact reference. |
| 3. Extraction | Choose invoice/PO/resume schema and run extraction. | Validate fields, store source page/coordinates and confidence with model/job metadata. |
| 4. Results | Inspect output JSON and document checks. | Highlight invalid/missing values and route uncertain fields to review. |

### Error and alternate path

- **Condition:** Corrupt/unsupported input, scan fails or model cannot read a page.
- **Recovery:** Reject or quarantine file, preserve source, mark unavailable values and request corrected file/manual review.

**Acceptance check.** Invoice fields link to source pages with confidence and missing fields remain unresolved until reviewed.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/files | List files |
| GET /v1/workspaces/{workspace_id}/document-jobs | List document jobs |
| POST /v1/workspaces/{workspace_id}/document-jobs | Process a document |
| GET /v1/workspaces/{workspace_id}/document-templates | List document templates |
| POST /v1/workspaces/{workspace_id}/document-templates | Create document template |
| GET /v1/workspaces/{workspace_id}/prompts | List prompts |
| POST /v1/workspaces/{workspace_id}/prompts | Create prompt |

**Related target entities:** files, document_jobs, document_templates, model_calls, ai_drafts, prompts.

**Feature groups covered** — 16.01, 16.02, 16.03, 16.04.

## Flow M16-F02 — Review and approve extracted records

![Functional flow diagram and primary screen wireframe for Review and approve extracted records](../assets/m16-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Review queue | Open low-confidence or sensitive extraction. | Return assigned permission-scoped review with source and redacted fields. |
| 2. Field review | Inspect source, correct value and add reason. | Validate type and business rule; retain extracted suggestion and corrected record. |
| 3. Decision | Approve/reject records and confirm necessary fields. | Persist one decision and reviewer identity; route back to workflow or reject invalid entries. |
| 4. Workflow link | Inspect downstream status. | Emit approved structured records only and reconcile transfer status. |

### Error and alternate path

- **Condition:** Reviewer cannot access source or data validation fails.
- **Recovery:** Keep pending review and direct owner to resolve permission or missing information.

**Acceptance check.** Corrected uncertain invoice amount enters downstream system only after review.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/document-jobs | List document jobs |
| POST /v1/workspaces/{workspace_id}/document-jobs | Process a document |
| GET /v1/workspaces/{workspace_id}/files | List files |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |
| GET /v1/workspaces/{workspace_id}/approval-votes | List approval votes |
| POST /v1/workspaces/{workspace_id}/approval-votes | Create approval vote |

**Related target entities:** document_jobs, files, tasks, approval_requests, approval_votes.

**Feature groups covered** — 16.05.

## Flow M16-F03 — Generate and deliver documents

![Functional flow diagram and primary screen wireframe for Generate and deliver documents](../assets/m16-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Template editor | Choose approved invoice/offer/certificate template and map fields. | Validate template version, required variables and record schema. |
| 2. Batch preview | Choose dataset, preview sample and confirm generation. | Create idempotent per-record jobs, isolate invalid rows and save output objects. |
| 3. Review | Inspect generated files and request approval where required. | Collect decision against artifacts/version; keep failed items visible. |
| 4. Delivery | Choose authorized e-signature or export destination. | Send approved artifact with stable operation key, record provider status and completed file. |

### Error and alternate path

- **Condition:** Invalid row or ambiguous signer response.
- **Recovery:** Record item failure separately; reconcile signature status before resend.

**Acceptance check.** Batch generates approved documents with invalid rows reported separately and traceable source/template.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/document-templates | List document templates |
| POST /v1/workspaces/{workspace_id}/document-templates | Create document template |
| GET /v1/workspaces/{workspace_id}/document-jobs | List document jobs |
| POST /v1/workspaces/{workspace_id}/document-jobs | Process a document |
| GET /v1/workspaces/{workspace_id}/files | List files |
| GET /v1/workspaces/{workspace_id}/tasks | List tasks |
| POST /v1/workspaces/{workspace_id}/tasks | Create task |
| PATCH /v1/workspaces/{workspace_id}/tasks/{id} | Update task |

**Related target entities:** document_templates, document_jobs, files, tasks, approval_requests.

**Feature groups covered** — 16.06, 16.07, 16.08.

## Rules, state and acceptance

- Keep large files in scoped object storage. Review uncertainty and gate sensitive document handoff; never put secrets in extracted content.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M16-F01 — Invoice fields link to source pages with confidence and missing fields remain unresolved until reviewed.
- [ ] M16-F02 — Corrected uncertain invoice amount enters downstream system only after review.
- [ ] M16-F03 — Batch generates approved documents with invalid rows reported separately and traceable source/template.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 19](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 07 Connections & secrets, 11 Files & project data, 12 Human tasks & approvals, 13 AI gateway & generation, 15 Knowledge & retrieval, 21 Document automation & data sync.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
