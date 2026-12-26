# fnF implementation plan

The application will be built in dependency order from [the approved module flow designs](../module-flow/README.md). Each increment must have working API, persistent state, application screens and an executable acceptance scenario. The existing pilot is the starting point and its saved workflows, published versions and run history must be preserved.

## Delivery sequence

| Increment | Modules and shared flows | Exit scenario |
| --- | --- | --- |
| 1. Workspace foundation | Shared P-F01–P-F03, P-F08, M08 | Two accounts have isolated workspaces; an owner creates projects and shares access by invitation. The application uses a persistent project context. |
| 2. Workflow authoring | M01, shared P-F04, initial M07 | Create a draft, configure supported nodes, validate, publish an immutable revision, and inspect history. |
| 3. Durable execution and external connections | M02, M04–M06, shared P-F05 | Accept a repeatable webhook/schedule, execute against a scoped test connection, persist step attempts, and recover without repeating a logical effect. |
| 4. Simulation and migration | M12, M24, initial M13 | Run fixtures and mocks against a pinned version; compare outputs and import a supported n8n workflow into a private draft. |
| 5. AI workflow building and model governance | M03, M25 | Generate, validate and review a provider-backed draft; measure calls and enforce approved model/budget policy. |
| 6. Business operations | M07, M09, M10, M14, M16, M17, M21, M22, M26, M27, shared P-F06–P-F07 | Install a sector bundle, process a document, pause for an authorized approval, resume a run and reconcile metrics and usage. |
| 7. Agencies and developers | M13, M18, M19, M23 | Publish and install reviewed connector versions; operate two isolated agency clients and mint an origin- and tenant-bound embedded session. |
| 8. Enterprise automation | M11, M15, M20, shared P-F09 | Capture an approved process baseline, run an isolated browser/device job, and review evidence and administrative controls. |

## Implementation rules

- The [architecture decisions and build roadmap](./ARCHITECTURE_AND_ROADMAP.md) records the binding technical decisions behind this sequence, the defects in the pilot data model that must be corrected before increment 2, and a measured effort baseline. The [eight-week sprint plan](./SPRINT_PLAN_8_WEEKS.md) schedules increments 1 to 3 across four contributors.
- The [feature coverage index](../module-flow/feature-coverage.md) tracks feature groups and their source scenarios. Keep implementation status at feature or scenario granularity; an increment is complete only when its acceptance checks pass.
- Begin with the PostgreSQL/SQLite-compatible data model and migrations. Separate tenancy, workflow draft, published version, deployment, accepted event, run and external effect records as their relevant increments ship.
- Preserve compatibility with the starter API and graph format while moving new features to the versioned API. Verify membership and role on each new project-scoped operation.
- Implement real workflows in small vertical increments. Provider-specific connections, payment processing and browser automation require authorized test accounts and isolated runtimes; make unsupported actions and pending contracts explicit.
- Verify backend tests, frontend type checking/build, migration upgrade and browser acceptance journeys for each increment. Update the generated contracts whenever API shapes change.

## Current increment

Workspace foundation and workflow lifecycle integration are in progress. Start by making the authenticated workspace/project context, membership, navigation, workflow library and current workflow editor function against a persistent scoped data model.
