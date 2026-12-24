# 19. Automation marketplace

**Planned release:** R3  |  **Module priority:** High  |  **Feature groups:** 8

Let vetted builders distribute reusable automation products. Buyers need a clear view of permissions, expected costs and support before installation.

## Module overview

| Design dimension | Specification |
| --- | --- |
| Actors | Buyer, seller, listing reviewer, marketplace operator, finance |
| Entry point | Workspace > Marketplace / Developer > Seller portal |
| Prerequisites | Verified seller or buyer identity, approved packages, license/payment support |
| Lifecycle | Listing draft → Submitted → Approved → Listed → Licensed → Installed → Updated/Retired |
| Relevant sprint tasks | R3 marketplace |
| Current repository baseline | No marketplace implementation. |

This specification describes proposed application behavior except where the current repository baseline identifies an existing capability. Release labels describe the earliest planned slice; individual secondary capabilities may arrive later.

### Module handoffs

Related designs include [07. Workflow templates & library](./07-workflow-templates-library.md), [13. Universal Integration Studio](./13-universal-integration-studio.md), [18. Agency & white-label management](./18-agency-white-label-management.md), [23. Embedded automation SDK](./23-embedded-automation-sdk.md), [27. Industry automation solutions](./27-industry-automation-solutions.md). Identity, project scope, permissions and deployment use the [shared platform flows](../01-shared-platform-flows.md).

### Navigation and permissions

- Open the module through the active workspace/project. Show an explicit empty state with an authorized create/setup action where no resources exist.
- Loading, unavailable, unauthorized, validation and conflict states must retain context and offer an appropriate recovery path. Hide operations the actor cannot perform and enforce permissions on API and worker.
- Recheck workspace, project and operation grants for every mutation. Sensitive values are masked by default; only allow authorized artifact access.

## Complete module user journey

An eligible seller enters Marketplace to register, prepare an owned sanitized listing and submit a candidate release. Buyers browse the approved version, inspect demo and permissions, acquire an entitlement, and install into their own workspace. Sellers manage releases and reconcile earnings and referrals after verified payment.

```mermaid
flowchart TD
    A["Open marketplace and choose seller or buyer entry"] --> B["Verify seller and review owned package digest"]
    B --> C{"Listing release and commercial terms approved?"}
    C -->|Yes| D["Expose published product and buyer reviews"]
    C -->|No| E["Return draft for seller correction or rejection"]
    E --> B
    D --> F["Acquire license and install permitted pinned version"]
    F --> G["Manage releases, support, earnings and reconciled referrals"]
```

Catalog, seller onboarding and submission review (19.01–19.03) control visibility. Buyer experience and commercial terms (19.04–19.05) control acquire and local installation. Release management, seller finances and affiliate program (19.06–19.08) use reviewed version and payment/refund evidence. Sellers cannot publish unreviewed packages or access buyer workspace credentials.

The grouped journeys below provide the screen wireframes and domain handoffs. Each feature is detailed separately after the feature coverage table.

## Feature coverage and interaction requirements

The feature rows follow the product strategy inventory; the named flow shows the entry point and end-to-end application behavior. Feature priority and module release come from the roadmap.

| Feature | Functional requirement | Priority | Flow |
| --- | --- | --- | --- |
| [19.01 Product catalog](#feature-19-01) | List workflow templates, premium connectors, agents, industry bundles, document templates, custom nodes, prompts, browser recipes, dashboards and services. | High | M19-F01 |
| [19.02 Seller onboarding](#feature-19-02) | Register developers, verify sellers and review listing ownership. Show verified badges and support contact details. | High | M19-F01 |
| [19.03 Submission review](#feature-19-03) | Check product quality, requested permissions, dependencies, example data and security before publication. | High | M19-F01 |
| [19.04 Buyer experience](#feature-19-04) | Offer previews, live demos, ratings, written reviews and install counts. Require users to confirm permissions before installing. | High | M19-F02 |
| [19.05 Commercial terms](#feature-19-05) | Support free listings, one-time purchases, subscriptions and licenses. Clearly state renewal, support and refund terms. | High | M19-F02 |
| [19.06 Release management](#feature-19-06) | Publish version updates and compatibility notes. Let customers review changes before upgrading installed products. | High | M19-F03 |
| [19.07 Seller finances](#feature-19-07) | Calculate earnings and commission, manage payouts and refunds and provide seller statements. | Medium | M19-F03 |
| [19.08 Affiliate program](#feature-19-08) | Track referred purchases, attribution windows and eligible partner earnings. | Medium | M19-F03 |

## Individual feature flows

<a id="feature-19-01"></a>

### Feature 19.01 — Product catalog

**Purpose and scope.** List workflow templates, premium connectors, agents, industry bundles, document templates, custom nodes, prompts, browser recipes, dashboards and services.

**Actor, entry and prerequisites.** Buyer enters Workspace > Marketplace > Catalog. Seller enters Listings > Catalog preview. Approved listings and permitted channel scope required.

**Priority and parent journey.** High, M19-F01.

**User-side flow**

1. **Choose product category such as workflow, connector, agent, bundle, document, node, prompt, browser recipe, dashboard or service.** Display only published eligible listing cards and category-specific metadata.
2. **Filter by search, compatibility, version, price or feature.** Query catalog metadata and current version availability within allowed channel, show no-match state.
3. **Open product card and inspect requirements, features, seller/support and permissions.** Render sanitized product details and release notes; show incompatibility or setup constraints before acquisition.
4. **Save or navigate to Acquire/Install for eligible version.** Retain listing/release identity in buyer journey; enforce entitlement and target compatibility later.

```mermaid
flowchart TD
    A["Open marketplace catalog category"] --> B["Search and inspect published listing metadata"]
    B --> C{"Version available and buyer eligible to view?"}
    C -->|Yes| D["Open approved product detail and requirements"]
    C -->|No| E["Show unavailable version or no eligible result"]
    E --> B
    D --> F["Continue to buyer acquisition or preview"]
```

**System behavior and state.** Catalog index derives from approved immutable releases and sanitized metadata with channel access/current state. Every detail/acquire read rechecks visibility and release availability.

**Edge cases and recovery**

- A listing becomes suspended while detail link is open. Refresh availability and disable Acquire for affected release.
- Catalog search matches unreviewed draft or private channel item. Exclude from results; unauthorized direct link denied.

**Acceptance check.** Buyer filters premium connectors by compatible workspace and views only eligible reviewed listing metadata, not unpublished drafts.

<a id="feature-19-02"></a>

### Feature 19.02 — Seller onboarding

**Purpose and scope.** Register developers, verify sellers and review listing ownership. Show verified badges and support contact details.

**Actor, entry and prerequisites.** Developer enters Marketplace > Become a seller. Authorized workspace identity, commercial eligibility and owned product/package required.

**Priority and parent journey.** High, M19-F01.

**User-side flow**

1. **Create seller profile, legal or business details and support contact.** Verify required fields/consent and show Pending verification with restricted financial details.
2. **Provide ownership evidence and configure eligible payout profile through approved provider.** Store verification references and masked status, associate account with authorized seller/workspace.
3. **Submit for reviewer verification.** Authorized reviewer checks identity, product ownership and policy; shows approved, rejected or changes requested with safe reason.
4. **On approval open Listings and inspect verified badge preview.** Enable only eligible seller actions and display approved public identity/support contact without private verification data.

```mermaid
flowchart TD
    A["Create seller profile and support contact"] --> B["Provide ownership and payout verification evidence"]
    B --> C{"Seller identity and ownership approved?"}
    C -->|Yes| D["Activate verified seller and listing access"]
    C -->|No| E["Keep seller pending or rejected and request correction"]
    E --> B
    D --> F["Show eligible badge and public support information"]
```

**System behavior and state.** Proposed seller entity stores verification reference/status and ownership associations, with restricted payout metadata. Review decision and revocation state gate seller capabilities.

**Edge cases and recovery**

- Seller cannot substantiate package ownership or identity details conflict. Keep publishing disabled, request corrective evidence without exposing other parties.
- Payout onboarding unavailable or verification revoked. Surface pending/restricted status; hold financial actions according to policy.

**Acceptance check.** Verified seller can create listing drafts with verified badge and support contact; unverified seller cannot publish or access another's evidence.

<a id="feature-19-03"></a>

### Feature 19.03 — Submission review

**Purpose and scope.** Check product quality, requested permissions, dependencies, example data and security before publication.

**Actor, entry and prerequisites.** Seller opens Listings > Draft > Submit review; authorized reviewer opens queue. Seller verified, owned package and versioned dependencies required.

**Priority and parent journey.** High, M19-F01.

**User-side flow**

1. **Select artifact/version, enter description, support terms, permissions and expected cost.** Sanitize package, strip source secrets and preview dependency/version and permission manifest.
2. **Run required quality/security and example tests.** Capture exact package digest, evidence, prohibited permission or unsafe artifact findings; show missing tests.
3. **Submit candidate to certification/security reviewer.** Review checks ownership, manifest, dependencies, example data and digest, and records approval/rejection/requested changes.
4. **If accepted choose publish; else fix and resubmit new digest.** Only reviewed immutable release becomes visible in eligible catalog; original review remains auditable.

```mermaid
flowchart TD
    A["Build sanitized listing and permission manifest"] --> B["Run required tests on package digest"]
    B --> C{"All required security and review checks approved?"}
    C -->|Yes| D["Publish reviewed release to approved catalog"]
    C -->|No| E["Return rejected candidate with actionable feedback"]
    E --> B
    D --> F["Store release digest and approval evidence"]
```

**System behavior and state.** Store immutable candidate digest, test evidence, reviewed permission/dependency manifest and reviewer decision. Publication rechecks identity and exact digest server-side.

**Edge cases and recovery**

- Package contains another client's workflow secrets/customer data. Reject candidate, require sanitization and new review before preview visibility.
- Seller edits artifact after submission. Invalidate prior candidate proof and require new digest to be reviewed.

**Acceptance check.** A candidate requesting unnecessary permission fails review, corrected digest can publish after approval, and no private example data appears in catalog.

<a id="feature-19-04"></a>

### Feature 19.04 — Buyer experience

**Purpose and scope.** Offer previews, live demos, ratings, written reviews and install counts. Require users to confirm permissions before installing.

**Actor, entry and prerequisites.** Buyer opens Product detail for eligible published release. Target workspace, authorized acquisition/install role and compatible runtime required.

**Priority and parent journey.** High, M19-F02.

**User-side flow**

1. **Inspect listing preview, live demo, reviews, rating/install count and release notes.** Demo runs with isolated synthetic data and shows requested capability, known estimates and version metadata.
2. **Choose target workspace/project and inspect required permissions/dependencies.** Validate membership and compatibility, identify missing local connections; show explicit consent checklist.
3. **Confirm permissions and acquire entitlement where required.** Store acknowledged manifest digest and use license flow; show pending if acquisition unresolved.
4. **Install and test local copy, optionally leave review after verifying acquisition.** Create version-pinned install with new scoped IDs and local connection setup; store eligible buyer review under moderation.

```mermaid
flowchart TD
    A["Inspect listing demo and reviews"] --> B["Choose workspace and review permissions"]
    B --> C{"Compatibility entitlement and consent satisfied?"}
    C -->|Yes| D["Install approved release into target project"]
    C -->|No| E["Show missing grant dependency or pending license"]
    E --> B
    D --> F["Test local installation and review result"]
```

**System behavior and state.** Store buyer consent to exact release manifest, confirmed entitlement and scoped install ID. Reviews reference eligible acquisition and moderation; display install counts according to permitted aggregate definition.

**Edge cases and recovery**

- Live demo tries unsupported external action. Block simulated effect and clearly label incomplete preview; no production provider call.
- Buyer cancels permission confirmation or workspace is incompatible. Do not install, explain unaccepted scopes/dependencies.

**Acceptance check.** Buyer inspects synthetic demo, confirms permissions, installs into compatible own workspace and can leave one eligible review without seller credentials copied.

<a id="feature-19-05"></a>

### Feature 19.05 — Commercial terms

**Purpose and scope.** Support free listings, one-time purchases, subscriptions and licenses. Clearly state renewal, support and refund terms.

**Actor, entry and prerequisites.** Seller configures approved pricing; authorized buyer opens Product detail > Acquire license. Agreed terms, price version, currency and payment integration required.

**Priority and parent journey.** High, M19-F02.

**User-side flow**

1. **Seller defines free, one-time, subscription or license offer including support, renewal and refund policy.** Validate terms and publish approved commercial version against release.
2. **Buyer selects offer and target workspace.** Show price snapshot, renewal cadence, support/refund and required plan limits; check existing entitlement before acquisition.
3. **Confirm free acquisition or authorized payment checkout.** Create unique purchase/license attempt, then wait for verified payment or subscription event; UI shows Pending where unresolved.
4. **Return to install after eligible entitlement activated.** Persist one scoped license and price snapshot, manage renewal/cancellation/refund according to terms and show access status.

```mermaid
flowchart TD
    A["Select approved commercial offer and workspace"] --> B["Review price snapshot and renewal terms"]
    B --> C{"Entitlement or verified payment confirmed?"}
    C -->|Yes| D["Activate scoped license for install"]
    C -->|No| E["Show pending payment or invalid offer and reconcile"]
    E --> B
    D --> F["Expose license status and terms history"]
```

**System behavior and state.** Proposed commercial offer and license entities pin release/terms version, price snapshot and workspace. Payment statuses transition from verified provider events and unique purchase IDs; uncertain/reversed effects reconcile under approved contracts.

**Edge cases and recovery**

- Buyer double-clicks checkout or callback replay arrives. Reuse purchase identity and reconcile actual payment; never charge or grant twice.
- Subscription expires or refund changes entitlement. Apply reviewed policy to current access and show affected installation without deleting buyer data automatically.

**Acceptance check.** Free and one-time purchase paths grant one license after eligibility, paid attempt remains pending until confirmed receipt, retry doesn't double charge.

<a id="feature-19-06"></a>

### Feature 19.06 — Release management

**Purpose and scope.** Publish version updates and compatibility notes. Let customers review changes before upgrading installed products.

**Actor, entry and prerequisites.** Seller enters Listing > Release management and buyer accesses Installed product > Updates. Verified seller, approved previous version and installed pin required.

**Priority and parent journey.** High, M19-F03.

**User-side flow**

1. **Create new version, set compatibility range and migration/release notes.** Compare schemas, manifest and dependency changes; surface breaking changes and test checklist.
2. **Run tests and submit digest for review.** Approved version can publish after certification; pending/failed version hidden from buyers.
3. **Buyer views available update and compares permissions/compatibility.** Show impacted references and migration plan; installed version stays pinned until consent.
4. **Confirm opt-in upgrade with tests or decline.** Create scoped version migration operation, retain rollback/history and show new installed state only after successful validation.

```mermaid
flowchart TD
    A["Draft release update and compatibility notes"] --> B["Run tests and obtain exact digest review"]
    B --> C{"Release approved and buyer upgrade eligible?"}
    C -->|Yes| D["Publish new version and apply opted in migration"]
    C -->|No| E["Keep prior installed version and resolve conflict"]
    E --> B
    D --> F["Record pinned install version and rollback history"]
```

**System behavior and state.** Store immutable listing releases, compatibility metadata, reviewed digest and installation version pins. Proposed upgrades use idempotent plan and explicit migrations/rollback with grants rechecked.

**Edge cases and recovery**

- Update adds write permission or breaks required field. Require fresh buyer consent and compatible migration/retest, never auto-enable new scope.
- Upgrade partly fails after creating dependencies. Show partial/blocked migration, preserve prior active version and reconcile before retry/rollback.

**Acceptance check.** Seller publishes approved v2 with notes; v1 installed behavior remains until buyer opts in and validated migration completes.

<a id="feature-19-07"></a>

### Feature 19.07 — Seller finances

**Purpose and scope.** Calculate earnings and commission, manage payouts and refunds and provide seller statements.

**Actor, entry and prerequisites.** Verified seller opens Marketplace > Seller finances; authorized finance operator handles disputes/payout. Cleared commercial transactions and approved payout profile required.

**Priority and parent journey.** Medium, M19-F03.

**User-side flow**

1. **Choose period and inspect earnings ledger.** Show confirmed purchases, provider fees, platform commission, refunds, adjustments and available/pending balance separately.
2. **Drill to transaction or disputed refund.** Display signed provider references and rate snapshot without unnecessary buyer data; reconcile actual status.
3. **Request payout or review scheduled payout preview.** Check eligible available balance, currency, payout limits and settlement authorization; create unique payout attempt.
4. **Inspect payout status and download seller statement.** Update only from verified provider receipt and expose pending/failed/reversed status with correction flow.

```mermaid
flowchart TD
    A["Select seller ledger period"] --> B["Reconcile purchases refunds fees and balance"]
    B --> C{"Cleared balance and payout eligibility valid?"}
    C -->|Yes| D["Create authorized payout attempt and statement"]
    C -->|No| E["Hold disputed funds or pending verification"]
    E --> B
    D --> F["Record verified payout and remaining balance"]
```

**System behavior and state.** Seller ledger records immutable price/fee snapshots and confirmed transaction events, refund adjustments and available/reserved balance. Proposed payout workflow uses unique key and verified receipt under reviewed commercial contracts.

**Edge cases and recovery**

- Refund occurs after commission accrual or payout. Apply auditable adjustment/reversal according to approved policy instead of mutating prior statement.
- Payout times out or callback repeats. Mark uncertain and reconcile provider transaction key before reissuing; receipt applied once.

**Acceptance check.** A purchase, commission and refund reconcile into correct payable amount, payout cannot exceed cleared funds and duplicate callback doesn't double pay.

<a id="feature-19-08"></a>

### Feature 19.08 — Affiliate program

**Purpose and scope.** Track referred purchases, attribution windows and eligible partner earnings.

**Actor, entry and prerequisites.** Approved affiliate or marketplace admin opens Affiliate program > Referrals. Consented tracking rules, attribution window and reviewed commercial eligibility required.

**Priority and parent journey.** Medium, M19-F03.

**User-side flow**

1. **Create referral link for permitted partner/listing and inspect attribution terms.** Generate partner/referral ID and display eligible period and privacy consent policy.
2. **Buyer opens referral and acquires eligible product with required notice/consent.** Record candidate attribution within configured window without exposing buyer details to affiliate.
3. **Affiliate views attributed events and estimated/eligible earnings.** Deduplicate eligible reconciled purchases, show pending rather than verified earnings for unconfirmed payment and reject expired/self-ineligible referrals.
4. **Review adjustment or payout eligibility after refund window.** Convert only eligible reconciled transaction into payable earning, apply reversal if refund/dispute and expose aggregate report.

```mermaid
flowchart TD
    A["Register partner and referral link"] --> B["Capture consented referral and purchase candidate"]
    B --> C{"Attribution window and verified purchase eligible?"}
    C -->|Yes| D["Calculate one partner earning by agreed terms"]
    C -->|No| E["Mark outside window duplicate or ineligible"]
    E --> B
    D --> F["Reconcile confirmed earning and payout report"]
```

**System behavior and state.** Proposed referral record stores consent outcome, bounded attribution window, partner/listing and verified purchase identity. Commission accrual follows reconciled transactions and reversals with restricted buyer data.

**Edge cases and recovery**

- Buyer declines tracking or referral window expired. Do not attribute purchase and report reason safely without exposing buyer identity.
- Refund or duplicate checkout event changes candidate earning. Reconcile actual transaction and reverse accrual under policy, never double-credit.

**Acceptance check.** Eligible referred purchase counts once within window, expired/refunded purchase does not yield duplicate or finalized earning, report includes pending/cleared amounts.

## Supporting grouped journeys and technical handoffs

The original cross-feature scenarios, screen wireframes, API operations and data handoffs below provide additional context for the individual feature flows above.

## Flow M19-F01 — Register seller and publish listing

![Functional flow diagram and primary screen wireframe for Register seller and publish listing](../assets/m19-f01.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Seller onboarding | Register developer, identity and payout profile. | Verify eligibility, establish seller account and scoped financial settings. |
| 2. Listing editor | Select reviewed template, connector or agent version; provide details and preview. | Sanitize source artifact, capture dependency versions, permission and expected cost manifest. |
| 3. Submission review | Submit listing with support and commercial terms. | Run quality, permission and security review; record approved version digest and reviewer decision. |
| 4. Listing review | Approve, request changes or reject. | Publish vetted version only or retain draft and feedback; make eligible catalog searchable. |

### Error and alternate path

- **Condition:** Seller verification or package review fails.
- **Recovery:** Block listing visibility, return specific issue for correction and resubmission.

**Acceptance check.** Unreviewed package cannot be acquired by another workspace, and approved public preview contains no private data.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/sellers | List sellers |
| POST /v1/workspaces/{workspace_id}/sellers | Create seller |
| PATCH /v1/workspaces/{workspace_id}/sellers/{id} | Update seller |
| GET /v1/workspaces/{workspace_id}/listings | List listings |
| POST /v1/workspaces/{workspace_id}/listings | Create listing |
| PATCH /v1/workspaces/{workspace_id}/listings/{id} | Update listing |
| GET /v1/workspaces/{workspace_id}/listing-releases | List listing releases |
| POST /v1/workspaces/{workspace_id}/listing-releases | Create listing release |
| GET /v1/workspaces/{workspace_id}/templates | List templates |
| POST /v1/workspaces/{workspace_id}/templates | Create template |
| PATCH /v1/workspaces/{workspace_id}/templates/{id} | Update template |
| GET /v1/workspaces/{workspace_id}/connector-versions | List connector versions |

**Related target entities:** sellers, listings, listing_releases, templates, connector_versions.

**Interface details still to define.**

- agents has no dedicated matching operation in the selected domains. Confirm interface design before implementation.

**Feature groups covered** — 19.01, 19.02, 19.03.

## Flow M19-F02 — Buy, license and install product

![Functional flow diagram and primary screen wireframe for Buy, license and install product](../assets/m19-f02.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Product detail | Browse using category, compatibility and feature filters. | Query published listings and permitted reviews; show version, permissions, pricing, support and demo. |
| 2. Acquire license | Choose free/purchase/subscription option and confirm target workspace. | Check price snapshot, existing entitlement and plan limits; process configured sandbox/authorized payment idempotently. |
| 3. Install | After entitlement confirmation, install in selected project. | Verify license and dependencies, create local drafts/installation with new scoped IDs, prompt for own credentials. |
| 4. Review | Test setup and review product after eligible acquisition. | Persist verified-buyer review with moderation; link updates and support contact. |

### Error and alternate path

- **Condition:** Payment uncertain, incompatible package or insufficient entitlement.
- **Recovery:** Check provider/payment status first, keep license pending; block install until entitlement and compatibility resolved.

**Acceptance check.** Retry of a purchase cannot create a duplicate charge/license, and install never copies seller credentials.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/listings | List listings |
| POST /v1/workspaces/{workspace_id}/listings | Create listing |
| PATCH /v1/workspaces/{workspace_id}/listings/{id} | Update listing |
| GET /v1/workspaces/{workspace_id}/listing-releases | List listing releases |
| POST /v1/workspaces/{workspace_id}/listing-releases | Create listing release |
| GET /v1/workspaces/{workspace_id}/licenses | List licenses |
| POST /v1/workspaces/{workspace_id}/licenses | Acquire a license |
| GET /v1/workspaces/{workspace_id}/listing-reviews | List listing reviews |
| POST /v1/workspaces/{workspace_id}/listing-reviews | Create listing review |
| PATCH /v1/workspaces/{workspace_id}/listing-reviews/{id} | Update listing review |
| GET /v1/workspaces/{workspace_id}/template-installs | List template installs |
| POST /v1/workspaces/{workspace_id}/template-installs | Install a template |
| GET /v1/workspaces/{workspace_id}/connector-installs | List connector installs |
| POST /v1/workspaces/{workspace_id}/connector-installs | Create connector install |

**Related target entities:** listings, listing_releases, licenses, listing_reviews, template_installs, connector_installs.

**Feature groups covered** — 19.04, 19.05.

## Flow M19-F03 — Manage release, payout and affiliate

![Functional flow diagram and primary screen wireframe for Manage release, payout and affiliate](../assets/m19-f03.png)

The drawing shows the proposed navigation, interaction area, contextual inspector and action controls. The screen sequence below defines behavior in detail.

### Screen-by-screen flow

| Screen / step | User action | Required system response / state |
| --- | --- | --- |
| 1. Release manager | Submit changed product version and compatibility notes. | Run review and compatibility tests for new release; preserve prior license terms and install pin. |
| 2. Buyer update | Notify eligible license holders and show upgrade impact. | Compare installed version and support; require opt-in migration/test where applicable. |
| 3. Seller finances | Inspect earnings, refunds and payout cycle. | Reconcile paid and refundable transactions, calculate fees and record auditable payout status. |
| 4. Affiliate | Configure eligible referral tracking and inspect attribution. | Store consented attribution and anti-duplicate rules; determine commission from reconciled transaction. |

### Error and alternate path

- **Condition:** Refund dispute, failed payout or incompatible update.
- **Recovery:** Hold affected settlement, show error/evidence and avoid modifying existing install automatically.

**Acceptance check.** Seller reporting reconciles a license purchase, refund and commission without duplicate payout.

### API and data handoff

| Proposed contract operation | Purpose |
| --- | --- |
| GET /v1/workspaces/{workspace_id}/listing-releases | List listing releases |
| POST /v1/workspaces/{workspace_id}/listing-releases | Create listing release |
| GET /v1/workspaces/{workspace_id}/listings | List listings |
| POST /v1/workspaces/{workspace_id}/listings | Create listing |
| PATCH /v1/workspaces/{workspace_id}/listings/{id} | Update listing |
| GET /v1/workspaces/{workspace_id}/licenses | List licenses |
| POST /v1/workspaces/{workspace_id}/licenses | Acquire a license |
| GET /v1/workspaces/{workspace_id}/seller-payouts | List seller payouts |
| GET /v1/workspaces/{workspace_id}/usage-ledger | List usage ledger |

**Related target entities:** listing_releases, listings, licenses, seller_payouts, usage_ledger.

**Feature groups covered** — 19.06, 19.07, 19.08.

## Rules, state and acceptance

- Public listing is reviewed sanitized copy. Buyer entitlements and operational data are local to buyer workspace. Payment and payout features require reviewed commercial contracts.
- Enforce tenant, project and resource permissions at both entry and effect time. Record immutable version or decision references for auditable actions.
- For work that may be retried, preserve operation identity and actual external result; distinguish waiting, blocked and failed state.
- When an operation is not fully defined by the proposed contract, agree on schemas, authorization, state transitions and error responses before implementation.

### QA checklist

- [ ] M19-F01 — Unreviewed package cannot be acquired by another workspace, and approved public preview contains no private data.
- [ ] M19-F02 — Retry of a purchase cannot create a duplicate charge/license, and install never copies seller credentials.
- [ ] M19-F03 — Seller reporting reconciles a license purchase, refund and commission without duplicate payout.
- [ ] Test empty, loading, unauthorized, invalid input, interrupted operation and stale/retried responses.
- [ ] Confirm every feature row is traceable to a user flow and authorized API/data transition.

## Source references

- [Feature expansion and priorities, page 22](../../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Application API contract](../../project-documentation/fnF_OpenAPI.json) and [API reference](../../project-documentation/03.fnF_API_Reference.pdf). Domain modules 06 Connector registry & SDK, 17 Subscriptions & invoices, 18 Metering, analytics & audit, 19 Templates & sector bundles, 23 Marketplace & licensing.
- [Database architecture](../../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD source](../../project-documentation/fnF_Database_ERD.drawio). See the per-flow data handoff for selected entities.
- [Sprint plan](../../project-documentation/SPRINTS.md) and [technology architecture](../../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf).
