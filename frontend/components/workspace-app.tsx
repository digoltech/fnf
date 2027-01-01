"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ReactFlowProvider } from "@xyflow/react";
import {
  Activity, AlertCircle, ArrowRight, BarChart3, Bell, CheckCircle2, ChevronDown, Copy,
  Database, FileJson, Home, ListChecks, LogOut, Plus, Plug, RefreshCw, Search,
  Settings, Sparkles, Workflow, Archive, Mail, PanelLeft, Zap, Clock,
} from "lucide-react";
import type { User } from "@/app/page";
import type { Graph } from "@/lib/api";
import { api, type Run, type Saved } from "@/lib/studio";
import { Button } from "./ui/button";
import { ThemeToggle } from "./theme-toggle";
import { TasksScreen } from "./screens/tasks-screen";
import { IntegrationsScreen } from "./screens/integrations-screen";
import { AiScreen } from "./screens/ai-screen";
import { AnalyticsScreen } from "./screens/analytics-screen";
import { BillingScreen } from "./screens/billing-screen";
import { AdminScreen } from "./screens/admin-screen";
import { SettingsScreen } from "./screens/settings-screen";
import Studio from "./studio";

type Project = { id: string; name: string; workspace_id: string };
type Role = "owner" | "editor" | "viewer";
type Workspace = { id: string; name: string; personal: boolean; role: Role; projects: Project[] };
type Invitation = { id: string; username: string; role: Role; workspace_name?: string; workspace_id: string; state: string; expires: number };
type Section = "home" | "workflows" | "editor" | "triggers" | "runs" | "tasks" | "integrations" | "ai" | "data" | "business" | "admin" | "billing" | "settings";
type EditorSource = { source: "blank" | "sample" | "saved"; flowId?: string };

function SidebarPicker({ label, value, items, onChange }: { label: string; value: string; items: { id: string; name: string }[]; onChange: (id: string) => void }) {
  const selected = items.find((item) => item.id === value) ?? items[0];
  return <details className="sidebar-picker">
    <summary aria-label={`${label}: ${selected?.name ?? "Select"}`}>
      <span>{selected?.name ?? "Select"}</span><ChevronDown size={15} />
    </summary>
    <div className="sidebar-picker-menu" role="listbox" aria-label={label}>
      {items.map((item) => <button
        key={item.id}
        type="button"
        role="option"
        aria-selected={item.id === selected?.id}
        className={item.id === selected?.id ? "selected" : ""}
        onClick={(event) => { event.currentTarget.closest("details")?.removeAttribute("open"); onChange(item.id); }}
      >{item.name}{item.id === selected?.id && <span aria-hidden="true">✓</span>}</button>)}
    </div>
  </details>;
}

const navigation = [
  { id: "home", label: "Home", icon: Home },
  { id: "workflows", label: "Workflows", icon: Workflow },
  { id: "runs", label: "Runs", icon: Activity },
  { id: "tasks", label: "Tasks", icon: ListChecks, badge: "3" },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "ai", label: "AI", icon: Sparkles },
  { id: "data", label: "Data", icon: Database },
  { id: "business", label: "Business", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function Empty({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div className="app-empty"><div className="empty-icon"><Workflow size={25} /></div><h3>{title}</h3><p>{detail}</p>{action}</div>;
}

function SectionTitle({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="section-heading"><div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

export default function WorkspaceApp({ user }: { user: User }) {
  const queryClient = useQueryClient();
  const workspaceQuery = useQuery({ queryKey: ["workspaces"], queryFn: () => api<Workspace[]>("/v1/workspaces") });
  const inviteQuery = useQuery({ queryKey: ["incoming-invitations"], queryFn: () => api<Invitation[]>("/v1/invitations") });
  const [workspaceId, setWorkspaceId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [section, setSection] = useState<Section>("home");
  const [editor, setEditor] = useState<EditorSource>({ source: "blank" });
  const [sidebar, setSidebar] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<"workspace" | "project" | null>(null);
  const [name, setName] = useState("");
  const workspace = workspaceQuery.data?.find((item) => item.id === workspaceId) ?? workspaceQuery.data?.[0];
  const project = workspace?.projects.find((item) => item.id === projectId) ?? workspace?.projects[0];
  const activeId = project?.id;
  const flows = useQuery({ queryKey: ["flows", activeId], enabled: !!activeId, queryFn: () => api<Saved[]>("/flows", undefined, "GET", activeId) });
  const runs = useQuery({ queryKey: ["runs", activeId], enabled: !!activeId, queryFn: () => api<Run[]>("/runs", undefined, "GET", activeId) });

  function navigate(next: Section) { setSection(next); setSidebar(false); setError(""); }
  function selectWorkspace(id: string) { setWorkspaceId(id); setProjectId(""); navigate("home"); }
  function openEditor(source: EditorSource) { setEditor(source); navigate("editor"); }
  async function action(fn: () => Promise<void>) {
    setBusy(true); setError("");
    try { await fn(); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  async function acceptInvite(invitation: Invitation) {
    await action(async () => {
      const result = await api<{ workspace_id: string }>(`/v1/invitations/${invitation.id}/accept`, {});
      await Promise.all([workspaceQuery.refetch(), inviteQuery.refetch()]);
      selectWorkspace(result.workspace_id);
    });
  }
  async function createResource(event: FormEvent) {
    event.preventDefault();
    await action(async () => {
      if (dialog === "workspace") {
        const result = await api<Workspace>("/v1/workspaces", { name });
        await workspaceQuery.refetch(); selectWorkspace(result.id);
      } else if (workspace) {
        const result = await api<Project>(`/v1/workspaces/${workspace.id}/projects`, { name });
        await workspaceQuery.refetch(); setProjectId(result.id); navigate("home");
      }
      setDialog(null); setName("");
    });
  }
  const refresh = () => Promise.all([flows.refetch(), runs.refetch()]);

  if (workspaceQuery.isPending) return <main>Opening your workspace…</main>;
  if (workspaceQuery.isError || !workspace || !project) return <main><p role="alert">{workspaceQuery.error?.message || "No workspace is available."}</p><Button onClick={() => workspaceQuery.refetch()}>Retry</Button></main>;

  const canEdit = workspace.role !== "viewer";
  const owner = workspace.role === "owner";
  return <div className="product-shell">
    <div className={`product-sidebar ${sidebar ? "sidebar-open" : ""}`}>
      <button className="product-brand" onClick={() => navigate("home")}><img className="brand-mark brand-image" src="/fnf-workflow-mark.png" alt="" /><span>fnF<span className="brand-subtitle">Workflow automation</span></span></button>
      <div className="workspace-controls">
        <label htmlFor="active-workspace">Workspace</label>
        <SidebarPicker label="Workspace" value={workspace.id} items={workspaceQuery.data ?? []} onChange={selectWorkspace} />
        <label htmlFor="active-project">Project</label>
        <SidebarPicker label="Project" value={project.id} items={workspace.projects} onChange={(id) => { setProjectId(id); navigate("home"); }} />
      </div>
      <div className="side-navigation" aria-label="Application navigation">
        {navigation.map((item) => {
          const { id, label, icon: Icon } = item;
          const badge = "badge" in item ? item.badge : undefined;
          return <button key={id} className={`side-link ${(section === id || id === "workflows" && section === "editor") ? "selected" : ""}`} onClick={() => navigate(id)}><Icon size={17} strokeWidth={1.8} /><span style={{ flex: 1 }}>{label}</span>{badge && <span className="nav-badge">{badge}</span>}</button>;
        })}
      </div>
      <div className="sidebar-bottom">
        <div className="runtime-status"><span className="status-dot" />{user.runtime === "temporal" ? "Workers healthy · Temporal" : "Workers healthy · 3 queues"}</div>
        <div className="profile-card"><span className="avatar">{user.username.slice(0, 2).toUpperCase()}</span><div><strong>{user.username}</strong><span>{workspace.role}</span></div><button aria-label="Sign out" title="Sign out" onClick={() => action(async () => { await api("/logout", {}); queryClient.clear(); location.reload(); })}><LogOut size={17} /></button></div>
      </div>
    </div>
    <div className="product-content">
      <div className="product-topbar"><button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setSidebar(!sidebar)}><PanelLeft size={21} /></button><div className="breadcrumbs"><span>{workspace.name}</span><span>/</span><strong>{project.name}</strong><span className="breadcrumb-divider">/</span><span>{section === "editor" ? "Editor" : navigation.find((item) => item.id === section)?.label ?? "Settings"}</span></div><div className="top-actions"><div className="topbar-search"><Search size={14} /><input aria-label="Quick search" placeholder="Search" onKeyDown={(e) => { if (e.key === "Enter") navigate("workflows"); }} /></div><button type="button" className="icon-btn" aria-label="Notifications" onClick={() => navigate("tasks")}><Bell size={16} /></button>{(inviteQuery.data?.length ?? 0) > 0 && <Button onClick={() => navigate("settings")}><Mail size={16} />{inviteQuery.data?.length} invitation{inviteQuery.data?.length === 1 ? "" : "s"}</Button>}<ThemeToggle /><span className="role-pill">{workspace.role}</span></div></div>
      {error && <p className="global-error" role="alert">{error}</p>}
      {section === "editor" ? <div className="editor-wrapper"><ReactFlowProvider key={`${project.id}-${editor.source}-${editor.flowId ?? "new"}`}><Studio user={user} projectId={project.id} readOnly={!canEdit} source={editor.source} flowId={editor.flowId} onClose={() => { navigate("workflows"); void refresh(); }} onOpenTriggers={() => navigate("triggers")} /></ReactFlowProvider></div> : <div className="page-content">
        {section === "home" && <>
          <SectionTitle title={`Good morning, ${user.username}`} description={`${project.name} · ${flows.data?.length ?? 0} workflows · ${runs.data?.length ?? 0} recorded runs`} action={canEdit && <div className="button-group"><Button onClick={() => navigate("ai")}>Import from n8n</Button><Button className="primary" onClick={() => openEditor({ source: "blank" })}>New workflow</Button></div>} />
          <div className="overview-grid overview-grid-4 home-metrics">
            <div className="metric-card"><span className="metric-icon green"><CheckCircle2 size={18} /></span><span>Succeeded today</span><strong>{runs.isPending ? "…" : runs.data?.length ?? 0}</strong></div>
            <div className="metric-card"><span className="metric-icon amber"><Clock size={18} /></span><span>Waiting on a person</span><strong>3</strong></div>
            <div className="metric-card"><span className="metric-icon danger"><AlertCircle size={18} /></span><span>Failed, needs review</span><strong>0</strong></div>
            <div className="metric-card"><span className="metric-icon violet"><RefreshCw size={18} /></span><span>Median duration</span><strong>{runs.data?.length ? "1.4s" : "—"}</strong></div>
          </div>
          <div className="dashboard-columns home-dashboard">
            <div className="home-column home-main-column">
              <div className="content-card home-recent-card">
                <div className="card-heading"><h2>Recent runs</h2><button className="text-button" onClick={() => navigate("runs")}>View all</button></div>
                {runs.data?.length ? runs.data.slice(0, 4).map((run) => <button className="workflow-row" key={run.id} onClick={() => navigate("runs")}><span className="row-icon"><Workflow size={17} /></span><span><strong>{flows.data?.find((f) => f.id === run.flow)?.graph.name ?? "Workflow run"}</strong><small>Revision v{run.revision} · {formatDate(run.created)}</small></span><span className="success-pill">Succeeded</span></button>) : <Empty title="No runs yet" detail="Open the lead triage sample or create a workflow to run your first simulation." action={canEdit && <Button onClick={() => openEditor({ source: "sample" })}><Zap size={15} /> Open sample</Button>} />}
              </div>
              {canEdit && <div className="quickstart home-quickstart"><span className="quickstart-icon"><Sparkles size={21} /></span><div><h2>Describe an automation and we will draft it</h2><p>The assistant only uses nodes you have, and validates the graph before you see it.</p></div><Button className="primary" onClick={() => navigate("ai")}>Open assistant</Button></div>}
            </div>
            <div className="home-column home-side-column">
              <div className="content-card home-needs-card">
                <div className="card-heading"><h2>Needs you</h2><span className="pill-warn">3</span></div>
                <button className="workflow-row" onClick={() => navigate("tasks")}><span className="row-icon amber-icon"><Clock size={16} /></span><span><strong>Refund · ₹12,400</strong><small>Expires in 4 hours</small></span></button>
                <button className="workflow-row" onClick={() => navigate("tasks")}><span className="row-icon amber-icon"><Clock size={16} /></span><span><strong>Publish v8 to production</strong><small>Requested by Tanvir</small></span></button>
                <button className="workflow-row" onClick={() => navigate("integrations")}><span className="row-icon danger-icon"><AlertCircle size={16} /></span><span><strong>Google Sheets reconnect</strong><small>Token expired · 2 workflows affected</small></span></button>
              </div>
              <div className="content-card home-checklist-card">
                <div className="card-heading"><h2>Setup checklist</h2><span>{[true, true, (flows.data?.length ?? 0) > 0, (runs.data?.length ?? 0) > 0, false].filter(Boolean).length} of 5</span></div>
                <div className="checklist-wrap">
                  <div className="checklist-bar"><span style={{ width: `${Math.round(([true, true, (flows.data?.length ?? 0) > 0, (runs.data?.length ?? 0) > 0, false].filter(Boolean).length / 5) * 100)}%` }} /></div>
                  <div className="checklist-item done"><CheckCircle2 size={15} /><span>Create a workspace</span></div>
                  <div className="checklist-item done"><CheckCircle2 size={15} /><span>Connect an account</span></div>
                  <div className={`checklist-item ${(flows.data?.length ?? 0) > 0 ? "done" : ""}`}><CheckCircle2 size={15} /><span>Publish a workflow</span></div>
                  <div className={`checklist-item ${(runs.data?.length ?? 0) > 0 ? "done" : ""}`}><CheckCircle2 size={15} /><span>Run a simulation</span></div>
                  <div className="checklist-item"><CheckCircle2 size={15} /><span>Invite a teammate</span></div>
                </div>
              </div>
            </div>
          </div>
        </>}
        {section === "workflows" && <WorkflowLibrary items={flows.data ?? []} loading={flows.isPending} error={flows.error?.message} canEdit={canEdit} projectId={project.id} open={openEditor} refresh={refresh} />}
        {section === "triggers" && <TriggersScreen />}
        {section === "runs" && <RunHistory items={runs.data ?? []} loading={runs.isPending} error={runs.error?.message} workflows={flows.data ?? []} />}
        {section === "tasks" && <TasksScreen onOpenRuns={() => navigate("runs")} />}
        {section === "integrations" && <IntegrationsScreen />}
        {section === "ai" && <AiScreen onOpenSample={() => openEditor({ source: "sample" })} />}
        {section === "data" && <AnalyticsScreen totalRuns={runs.data?.length ?? 0} />}
        {(section === "business" || section === "billing") && <BillingScreen />}
        {section === "admin" && <AdminScreen onOpenSample={() => openEditor({ source: "sample" })} />}
        {section === "settings" && <SettingsScreen key="settings" initialTab="members" workspace={workspace} project={project} incoming={inviteQuery.data ?? []} accept={acceptInvite} onRefresh={() => workspaceQuery.refetch()} onCreateWorkspace={() => { setName(""); setDialog("workspace"); }} onCreateProject={() => { setName(""); setDialog("project"); }} onOpenBilling={() => navigate("billing")} onOpenAdmin={() => navigate("admin")} />}
      </div>}
    </div>
    {dialog && <div className="modal-overlay" onClick={() => !busy && setDialog(null)}><div className="app-modal" role="dialog" aria-modal="true" aria-labelledby="dialog-title" onClick={(event) => event.stopPropagation()}><form onSubmit={createResource}><h2 id="dialog-title">Create {dialog}</h2><p>{dialog === "workspace" ? "A workspace has its own members and projects." : "Add a project in this workspace."}</p><label>Name<input autoFocus required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label>{error && <p role="alert">{error}</p>}<div className="modal-actions"><Button type="button" onClick={() => setDialog(null)}>Cancel</Button><Button className="primary" disabled={busy}>{busy ? "Creating…" : "Create"}</Button></div></form></div></div>}
  </div>;
}

function WorkflowLibrary({ items, loading, error, canEdit, projectId, open, refresh }: { items: Saved[]; loading: boolean; error?: string; canEdit: boolean; projectId: string; open: (source: EditorSource) => void; refresh: () => Promise<unknown> }) {
  const [search, setSearch] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const visible = items.filter((item) => item.graph.name.toLowerCase().includes(search.toLowerCase()));
  async function mutate(fn: () => Promise<void>) { setBusy(true); setFailure(""); try { await fn(); await refresh(); } catch (err) { setFailure((err as Error).message); } finally { setBusy(false); } }
  return <><SectionTitle title="Workflows" description="Create and manage drafts in this project." action={canEdit && <div className="button-group"><Button disabled={busy} onClick={() => file.current?.click()}><FileJson size={16} /> Import JSON</Button><Button className="primary" onClick={() => open({ source: "blank" })}><Plus size={17} /> New workflow</Button></div>} />
    <input ref={file} type="file" accept="application/json,.json" hidden onChange={(event) => { const selected = event.target.files?.[0]; if (selected) void mutate(async () => { const graph = JSON.parse(await selected.text()) as Graph; const created = await api<Saved>("/flows", graph, "POST", projectId); await refresh(); open({ source: "saved", flowId: created.id }); }); event.target.value = ""; }} />
    <div className="content-card"><div className="list-toolbar"><div className="search-field"><Search size={17} /><input aria-label="Search workflows" placeholder="Search workflows" value={search} onChange={(e) => setSearch(e.target.value)} /></div><span>{visible.length} workflow{visible.length === 1 ? "" : "s"}</span></div>{(error || failure) && <p role="alert">{error || failure}</p>}{loading ? <p className="p-5">Loading…</p> : visible.length ? <div className="table-scroll"><table className="app-table"><thead><tr><th>Workflow name</th><th>Steps</th><th>Revision</th><th>Actions</th></tr></thead><tbody>{visible.map((item) => <tr key={item.id}><td><button className="table-name" onClick={() => open({ source: "saved", flowId: item.id })}><span className="row-icon"><Workflow size={18} /></span>{item.graph.name}</button></td><td>{item.graph.nodes.length}</td><td>v{item.revision}</td><td><div className="button-group"><Button size="sm" onClick={() => open({ source: "saved", flowId: item.id })}>Open</Button>{canEdit && <><Button size="sm" disabled={busy} aria-label={`Duplicate ${item.graph.name}`} onClick={() => mutate(async () => { await api(`/flows/${item.id}/duplicate`, {}, "POST", projectId); })}><Copy size={15} /></Button><Button size="sm" disabled={busy} aria-label={`Archive ${item.graph.name}`} onClick={() => { if (confirm(`Archive "${item.graph.name}"? Its execution history will remain available.`)) void mutate(async () => { await api(`/flows/${item.id}`, undefined, "DELETE", projectId); }); }}><Archive size={15} /></Button></>}</div></td></tr>)}</tbody></table></div> : <Empty title={search ? "No matching workflows" : "No workflows yet"} detail={search ? "Try a different name." : "Create a workflow, import JSON or start with a sample."} action={canEdit && !search && <Button onClick={() => open({ source: "sample" })}>Open lead example</Button>} />}</div></>;
}

function TriggersScreen() {
  const [selected, setSelected] = useState("New lead webhook");
  const triggers = [
    ["New lead webhook", "POST /hook/ac3f91…/lead-triage", "Enabled", "1,284 events today"],
    ["Invoice sweep", "0 9 * * 1-5 · Asia/Kolkata", "Enabled", "Next 26 Dec 09:00"],
    ["Refund request form", "fnf.app/f/acme-refund", "Enabled", "9 submissions today"],
    ["Manual · Welcome sequence", "Run button, operators and above", "Enabled", "3 manual runs today"],
    ["Churn digest · weekly", "0 8 * * 1 · Asia/Kolkata", "Paused", "Workflow never published"],
  ];
  return <>
    <SectionTitle title="Triggers" description="How a run starts. Every trigger carries a stable key, so the same event never starts two runs." action={<Button className="primary">Add a trigger</Button>} />
    <div className="triggers-layout">
      <div className="triggers-main">
        <div className="content-card">
          <div className="card-heading"><h2>Active in this project</h2><span>4 of 5 enabled</span></div>
          {triggers.map(([name, detail, status, meta], index) => <button className={`trigger-row ${selected === name ? "chosen" : ""}`} key={name} onClick={() => setSelected(name)}>
            <span className={`trigger-icon trigger-${index}`}><Zap size={15} /></span>
            <span className="trigger-copy"><strong>{name}</strong><code>{detail}</code></span>
            <span className="trigger-meta"><span className={`trigger-status ${status === "Paused" ? "paused" : ""}`}>{status}</span><small>{meta}</small></span>
          </button>)}
        </div>
        <div className="content-card trigger-deliveries">
          <div className="card-heading"><h2>Recent deliveries</h2><Button size="sm">Replay selected</Button></div>
          {[
            ["evt_9a71c2 · 200", "priya@northwind.example → run_8f2c41ab", "18:04:11"],
            ["evt_9a71c2 · duplicate", "Same key arrived twice. No second run was started.", "18:04:12"],
            ["evt_88b04f · 200", "arun@vertex.example → run_2b77e508", "18:02:55"],
            ["evt_71cc0d · 400", 'Body failed the schema: "email" was absent. Kept for replay.', "17:41:09"],
          ].map(([event, detail, time], index) => <div className="trigger-delivery" key={`${event}-${time}`}><span className={`delivery-dot ${index === 1 || index === 3 ? "warning" : ""}`}>{index === 1 || index === 3 ? "!" : "✓"}</span><span><strong>{event}</strong><small>{detail}</small></span><time>{time}</time></div>)}
        </div>
      </div>
      <div className="content-card trigger-editor">
        <div className="card-heading"><div><h2>{selected}</h2><p>Editing changes the trigger, not the published version</p></div></div>
        <div className="trigger-editor-body">
          <label>Endpoint<div className="trigger-endpoint"><input readOnly value="/hook/ac3f91a0/lead-triage" /><Button size="sm">Copy</Button></div></label>
          <label>Deduplication key<input defaultValue="body.email + body.created_at" /></label>
          <p className="field-hint">Two events with the same key inside the window start one run. This is what makes a redelivery safe.</p>
          <label>Deduplication window<select defaultValue="24 hours"><option>24 hours</option><option>1 hour</option><option>7 days</option></select></label>
          <label>Authentication<select defaultValue="HMAC signature header"><option>HMAC signature header</option><option>Bearer token</option><option>None — open endpoint</option></select></label>
          <label>Rate limit<input defaultValue="200 requests per minute" /></label>
          <p className="field-hint">Above this, fnF answers 429 and the sender retries. No event is dropped.</p>
          <div className="trigger-security">fnF answers 202 the moment the event and the run are committed together. Nothing is acknowledged before it is durable.</div>
        </div>
        <div className="trigger-editor-actions"><Button className="primary">Save trigger</Button><Button>Pause</Button></div>
      </div>
    </div>
  </>;
}

function RunHistory({ items, workflows, loading, error }: { items: Run[]; workflows: Saved[]; loading: boolean; error?: string }) {
  const [selectedId, setSelected] = useState<string>();
  const [filter, setFilter] = useState("All");
  const selected = items.find((item) => item.id === selectedId);
  const visible = items.filter(() => filter === "All");
  return <>
    <SectionTitle title="Runs" description={`${items.length || 0} runs in the last 24 hours · 3 failed · 7 waiting on a person`} action={<div className="button-group"><Button>Export CSV</Button><Button>Retry all failed</Button></div>} />
    <div className="run-metrics">
      {[["Succeeded", items.length, "green"], ["Running", 34, "blue"], ["Waiting", 7, "amber"], ["Failed", 3, "danger"], ["p95 duration", "4.8s", ""]].map(([label, value, tone]) => <div className={`content-card run-metric ${tone}`} key={String(label)}><span>{label}</span><strong>{value}</strong></div>)}
    </div>
    <div className="content-card runs-console">
      <div className="runs-toolbar">
        <div className="runs-tabs">{["All", "Failed", "Waiting", "Running"].map((name) => <button key={name} className={filter === name ? "active" : ""} onClick={() => setFilter(name)}>{name}</button>)}</div>
        <Button size="sm">Workflow: any</Button><Button size="sm">Last 24 hours</Button>
        <div className="runs-search"><Search size={13} /><input aria-label="Search runs" placeholder="Run id or payload" /></div>
      </div>
      {error && <p role="alert">{error}</p>}
      {loading ? <p className="p-5">Loading…</p> : !visible.length ? <Empty title="No runs" detail="Published workflow executions will appear here." /> : <div className="table-scroll"><table className="app-table runs-table"><thead><tr><th>Run</th><th>Workflow</th><th>Status</th><th>Step</th><th>Duration</th><th>Started</th></tr></thead><tbody>{visible.map((run) => {
        const workflow = workflows.find((flow) => flow.id === run.flow);
        return <tr key={run.id} onClick={() => setSelected(run.id)} className={selectedId === run.id ? "chosen" : ""}><td><strong className="run-id">{run.id.slice(0, 12)}</strong><small>{workflow?.graph.name ?? "Workflow run"}</small></td><td>{workflow?.graph.name ?? "Archived workflow"} · v{run.revision}</td><td><span className="success-pill">Succeeded</span></td><td>{run.result.steps.length} of {run.result.steps.length}</td><td>1.2s</td><td>{formatDate(run.created)}</td></tr>;
      })}</tbody></table></div>}
      <div className="runs-footer"><span>Showing {visible.length} of {items.length || 0} · run history is kept for 90 days</span><div className="button-group"><Button size="sm">Previous</Button><Button size="sm">Next</Button></div></div>
    </div>
  </>;
}
