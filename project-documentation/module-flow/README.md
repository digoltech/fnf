# fnF module flow documentation

A developer-ready blueprint for the entire fnF product, with a complete user-side lifecycle for every module and a dedicated feature flow for every source feature. Each independently named module specification includes step-by-step user actions, corresponding system behavior, editable Mermaid decisions, feature-specific edge cases and acceptance checks. The current starter is the baseline; these documents define proposed product behavior across the private beta and later releases.

**Coverage** — 27 individual module documents, 284 individual feature flows, 27 module lifecycle diagrams, 81 supporting grouped-flow wireframes and 9 shared platform journeys.

## Start here

| Document | What it contains | Formats |
| --- | --- | --- |
| Master application flow | Overall navigation, roles, end-to-end cross-module experiences, state model and release plan. | [Markdown](./00-master-app-flow.md) / [PDF](./00-master-app-flow.pdf) |
| Shared platform flows | Nine journeys for onboarding, workspace access, deployment, triggers, data, billing, security and platform administration. | [Markdown](./01-shared-platform-flows.md) / [PDF](./01-shared-platform-flows.pdf) |
| Feature coverage | Direct links to all 284 individual feature sections, priorities and related parent journey IDs. | [Markdown](./feature-coverage.md) / [PDF](./feature-coverage.pdf) |
| Approved documentation plan | Scope and agreed wireframe-level design deliverables. | [Markdown](./PLAN.md) / [PDF](./PLAN.pdf) |

## Complete module library

| Module | Release | Features | Markdown | PDF |
| --- | --- | --- | --- | --- |
| 01. Visual workflow builder | R1 | 18 | [Open](./modules/01-visual-workflow-builder.md) | [Open](./modules/01-visual-workflow-builder.pdf) |
| 02. Workflow execution engine | R1 | 15 | [Open](./modules/02-workflow-execution-engine.md) | [Open](./modules/02-workflow-execution-engine.pdf) |
| 03. AI workflow builder & assistant | R1 | 17 | [Open](./modules/03-ai-workflow-builder-assistant.md) | [Open](./modules/03-ai-workflow-builder-assistant.pdf) |
| 04. Integration management | R1 | 14 | [Open](./modules/04-integration-management.md) | [Open](./modules/04-integration-management.pdf) |
| 05. Execution history & debugging | R1 | 14 | [Open](./modules/05-execution-history-debugging.md) | [Open](./modules/05-execution-history-debugging.pdf) |
| 06. Credentials & security | R1 | 13 | [Open](./modules/06-credentials-security.md) | [Open](./modules/06-credentials-security.pdf) |
| 07. Workflow templates & library | R2 | 11 | [Open](./modules/07-workflow-templates-library.md) | [Open](./modules/07-workflow-templates-library.pdf) |
| 08. Teams & workspaces | R1 | 12 | [Open](./modules/08-teams-workspaces.md) | [Open](./modules/08-teams-workspaces.pdf) |
| 09. Analytics & reporting | R2 | 13 | [Open](./modules/09-analytics-reporting.md) | [Open](./modules/09-analytics-reporting.pdf) |
| 10. AI agents | R2 | 15 | [Open](./modules/10-ai-agents.md) | [Open](./modules/10-ai-agents.pdf) |
| 11. Automation discovery & process mining | R4 | 8 | [Open](./modules/11-automation-discovery-process-mining.md) | [Open](./modules/11-automation-discovery-process-mining.pdf) |
| 12. Workflow simulation & testing lab | R1 | 8 | [Open](./modules/12-workflow-simulation-testing-lab.md) | [Open](./modules/12-workflow-simulation-testing-lab.pdf) |
| 13. Universal Integration Studio | R3 | 8 | [Open](./modules/13-universal-integration-studio.md) | [Open](./modules/13-universal-integration-studio.pdf) |
| 14. Human tasks & approvals | R2 | 8 | [Open](./modules/14-human-tasks-approvals.md) | [Open](./modules/14-human-tasks-approvals.pdf) |
| 15. Browser automation & RPA Studio | R4 | 8 | [Open](./modules/15-browser-automation-rpa-studio.md) | [Open](./modules/15-browser-automation-rpa-studio.pdf) |
| 16. Document intelligence & automation | R2 | 8 | [Open](./modules/16-document-intelligence-automation.md) | [Open](./modules/16-document-intelligence-automation.pdf) |
| 17. AI digital employees | R2 | 9 | [Open](./modules/17-ai-digital-employees.md) | [Open](./modules/17-ai-digital-employees.pdf) |
| 18. Agency & white-label management | R3 | 8 | [Open](./modules/18-agency-white-label-management.md) | [Open](./modules/18-agency-white-label-management.pdf) |
| 19. Automation marketplace | R3 | 8 | [Open](./modules/19-automation-marketplace.md) | [Open](./modules/19-automation-marketplace.pdf) |
| 20. Local desktop automation agent | R4 | 8 | [Open](./modules/20-local-desktop-automation-agent.md) | [Open](./modules/20-local-desktop-automation-agent.pdf) |
| 21. Data synchronization & migration | R2 | 8 | [Open](./modules/21-data-synchronization-migration.md) | [Open](./modules/21-data-synchronization-migration.pdf) |
| 22. Omnichannel communication | R2 | 8 | [Open](./modules/22-omnichannel-communication.md) | [Open](./modules/22-omnichannel-communication.pdf) |
| 23. Embedded automation SDK | R3 | 8 | [Open](./modules/23-embedded-automation-sdk.md) | [Open](./modules/23-embedded-automation-sdk.pdf) |
| 24. Automation migration assistant | R1 | 8 | [Open](./modules/24-automation-migration-assistant.md) | [Open](./modules/24-automation-migration-assistant.pdf) |
| 25. AI cost & model management | R2 | 8 | [Open](./modules/25-ai-cost-model-management.md) | [Open](./modules/25-ai-cost-model-management.pdf) |
| 26. Mobile application | R2 | 8 | [Open](./modules/26-mobile-application.md) | [Open](./modules/26-mobile-application.pdf) |
| 27. Industry automation solutions | R2 | 13 | [Open](./modules/27-industry-automation-solutions.md) | [Open](./modules/27-industry-automation-solutions.pdf) |

## How to use the designs

- Product and frontend teams start with the master map and follow screen-by-screen module interactions to design route hierarchy, states and controls.
- Backend and runtime teams use the flow state transition, API operation links, database entities, exception paths and idempotency rules. Source contracts describe proposed v1 behavior and require implementation review.
- AI and connector teams use the allowed node contracts, context boundaries, permission checks, fixtures and cost controls.
- QA follows individual feature acceptance checks and the feature coverage index across positive, negative, retry, review and cross-tenant scenarios.

## Terminology

| Term | Meaning |
| --- | --- |
| Workspace | Tenant-level resource and access boundary, inside an organization. |
| Project | Scoped container for workflow, connections, data, deployment and collaborators. |
| Draft/revision | Editable graph and revision counter. |
| Published version | Immutable graph plus pinned dependencies and checksum. |
| Deployment | Approved published version associated with an environment and activation state. |
| Trigger/event | Authorized entry point and normalized external or manual event. |
| Run/activity | Durable logical execution and individual external or pure step attempt. |
| Connection | Scoped authorized provider account, backed by a protected secret reference. |
| Fixture/mock | Synthetic or approved test input and response used for simulation. |
| Approval | Authorized decision task that durably waits/resumes a workflow or tool call. |

## Source documentation

- [n8n module-wise feature guide](../project-documentation/01.n8n_Module_Wise_Feature_Guide.pdf)
- [fnF technology stack and architecture](../project-documentation/02.fnF_Technology_Stack_and_Architecture.pdf)
- [fnF application API reference](../project-documentation/03.fnF_API_Reference.pdf) and [OpenAPI JSON](../project-documentation/fnF_OpenAPI.json)
- [Database architecture](../project-documentation/04.fnF_Database_Architecture.pdf) and [ERD](../project-documentation/fnF_Database_ERD.drawio)
- [Feature expansion and priorities](../project-documentation/05.fnF_Feature_Expansion_and_Priorities.pdf)
- [Sprint plan](../project-documentation/SPRINTS.md) and [starter application README](../README.md)
- [Architecture decisions and build roadmap](../ARCHITECTURE_AND_ROADMAP.md) assesses the current implementation against these designs and records the binding technical decisions
- [Eight-week sprint plan](../SPRINT_PLAN_8_WEEKS.md) schedules the first private-beta slice across four contributors

The retained wireframes illustrate the supporting grouped journeys. The individual module and feature flows are expressed as editable Mermaid fences within each Markdown document and rendered as diagrams in its PDF. The Mermaid diagrams and supporting wireframes together specify functional behavior.

## Maintain and regenerate

Markdown is the editable content source. The [wireframe source](./tools/wireframe-source.json) holds the flow-specific diagram labels, actions, screen content, and exception paths. Edit the matching Markdown and visual source together when a flow changes.

From the repository root, install the [small document rendering dependencies](./tools/requirements.txt) and rebuild in order.

~~~powershell
python -m pip install -r module-flow/tools/requirements.txt
npm install --prefix module-flow/tools
python module-flow/tools/render_wireframes.py
node module-flow/tools/render_mermaid.mjs
python module-flow/tools/export_pdf.py
~~~

The Mermaid renderer validates all fenced Mermaid charts and saves rendered PNG diagrams under assets/mermaid/. It uses an installed Chrome/Edge browser or Playwright Chromium. If no browser is installed, use npx playwright install chromium from the tools directory. The PDF exporter renders each Markdown file directly from the current content, wireframes and validated images. PDF links resolve to local files when the viewer supports local links.
