"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ReactFlowProvider } from "@xyflow/react";
import {
  Activity, ArrowRight, CheckCircle2, ChevronDown, Copy, FileJson, FolderPlus,
  LayoutDashboard, LogOut, Plus, Search, Settings, Sparkles, Users, Workflow,
  Archive, Mail, PanelLeft, Zap, Clock,
} from "lucide-react";
import type { User } from "@/app/page";
import type { Graph } from "@/lib/api";
import { api, type Run, type Saved } from "@/lib/studio";
import { Button } from "./ui/button";
import Studio from "./studio";

type Project = { id: string; name: string; workspace_id: string };
type Role = "owner" | "editor" | "viewer";
type Workspace = { id: string; name: string; personal: boolean; role: Role; projects: Project[] };
type Member = { id: string; username: string; role: Role };
type Invitation = { id: string; username: string; role: Role; workspace_name?: string; workspace_id: string; state: string; expires: number };
type Section = "home" | "workflows" | "editor" | "runs" | "team" | "settings";
type EditorSource = { source: "blank" | "sample" | "saved"; flowId?: string };

const navigation = [
  { id: "home", label: "Overview", icon: LayoutDashboard },
  { id: "workflows", label: "Workflows", icon: Workflow },
  { id: "runs", label: "Executions", icon: Activity },
  { id: "team", label: "People & access", icon: Users },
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
      <button className="product-brand" onClick={() => navigate("home")}><span className="brand-mark"><Workflow size={22} strokeWidth={2.4} /></span><span>fnF<span className="brand-subtitle">Workflow automation</span></span></button>
      <div className="workspace-controls">
        <label htmlFor="active-workspace">Workspace</label>
        <div className="select-wrap"><select id="active-workspace" value={workspace.id} onChange={(e) => selectWorkspace(e.target.value)}>{workspaceQuery.data?.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><ChevronDown size={15} /></div>
        <label htmlFor="active-project">Project</label>
        <div className="select-wrap"><select id="active-project" value={project.id} onChange={(e) => { setProjectId(e.target.value); navigate("home"); }}>{workspace.projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><ChevronDown size={15} /></div>
      </div>
      <div className="side-navigation" aria-label="Application navigation">
        {navigation.map(({ id, label, icon: Icon }) => <button key={id} className={`side-link ${(section === id || id === "workflows" && section === "editor") ? "selected" : ""}`} onClick={() => navigate(id)}><Icon size={17} strokeWidth={1.8} />{label}</button>)}
        {canEdit && <button className="side-link" onClick={() => { openEditor({ source: "sample" }); }}><Sparkles size={17} strokeWidth={1.8} />Start from example</button>}
      </div>
      <div className="sidebar-bottom">
        <div className="runtime-status"><span className="status-dot" />{user.runtime === "temporal" ? "Temporal runtime" : "Local runtime"}</div>
        <div className="profile-card"><span className="avatar">{user.username.slice(0, 2).toUpperCase()}</span><div><strong>{user.username}</strong><span>{workspace.role}</span></div><button aria-label="Sign out" title="Sign out" onClick={() => action(async () => { await api("/logout", {}); queryClient.clear(); location.reload(); })}><LogOut size={17} /></button></div>
      </div>
    </div>
    <div className="product-content">
      <div className="product-topbar"><button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setSidebar(!sidebar)}><PanelLeft size={21} /></button><div className="breadcrumbs"><span>{workspace.name}</span><span>/</span><strong>{project.name}</strong><span className="breadcrumb-divider">/</span><span>{section === "editor" ? "Editor" : navigation.find((item) => item.id === section)?.label}</span></div><div className="top-actions">{(inviteQuery.data?.length ?? 0) > 0 && <Button onClick={() => navigate("team")}><Mail size={16} />{inviteQuery.data?.length} invitation{inviteQuery.data?.length === 1 ? "" : "s"}</Button>}<span className="role-pill">{workspace.role}</span></div></div>
      {error && <p className="global-error" role="alert">{error}</p>}
      {section === "editor" ? <div className="editor-wrapper"><ReactFlowProvider key={`${project.id}-${editor.source}-${editor.flowId ?? "new"}`}><Studio user={user} projectId={project.id} readOnly={!canEdit} source={editor.source} flowId={editor.flowId} onClose={() => { navigate("workflows"); void refresh(); }} /></ReactFlowProvider></div> : <div className="page-content">
        {section === "home" && <>
          <SectionTitle title={`Welcome, ${user.username}`} description={`Manage automations and execution history in ${project.name}.`} action={canEdit && <Button className="primary" onClick={() => openEditor({ source: "blank" })}><Plus size={17} /> Create workflow</Button>} />
          <div className="overview-grid">
            <div className="metric-card"><span className="metric-icon blue"><Workflow size={20} /></span><span>Saved workflows</span><strong>{flows.isPending ? "…" : flows.data?.length ?? "—"}</strong><button onClick={() => navigate("workflows")}>View workflows <ArrowRight size={14} /></button></div>
            <div className="metric-card"><span className="metric-icon green"><CheckCircle2 size={20} /></span><span>Recorded executions</span><strong>{runs.isPending ? "…" : runs.data?.length ?? "—"}</strong><button onClick={() => navigate("runs")}>View history <ArrowRight size={14} /></button></div>
            <div className="metric-card"><span className="metric-icon violet"><FolderPlus size={20} /></span><span>Workspace projects</span><strong>{workspace.projects.length}</strong><button onClick={() => navigate("settings")}>Manage projects <ArrowRight size={14} /></button></div>
          </div>
          <div className="dashboard-columns"><div className="content-card"><div className="card-heading"><div><h2>Recent workflows</h2><p>Open a draft to continue editing.</p></div><button className="text-button" onClick={() => navigate("workflows")}>View all <ArrowRight size={15} /></button></div>{flows.isPending ? <p className="p-5">Loading workflows…</p> : flows.isError ? <p role="alert">{flows.error.message}</p> : flows.data?.length ? flows.data.slice(0, 5).map((flow) => <button className="workflow-row" key={flow.id} onClick={() => openEditor({ source: "saved", flowId: flow.id })}><span className="row-icon"><Workflow size={18} /></span><span><strong>{flow.graph.name}</strong><small>{flow.graph.nodes.length} steps · Revision {flow.revision}</small></span><ArrowRight size={17} /></button>) : <Empty title="Create your first workflow" detail="Start with an empty canvas or use the lead routing example." action={canEdit && <Button onClick={() => openEditor({ source: "sample" })}><Zap size={15} /> Use sample workflow</Button>} />}</div><div className="content-card"><div className="card-heading"><div><h2>Recent activity</h2><p>Completed simulation runs.</p></div></div>{runs.data?.length ? runs.data.slice(0, 5).map((run) => <div className="activity-row" key={run.id}><CheckCircle2 size={18} className="success-icon" /><div><strong>{flows.data?.find((f) => f.id === run.flow)?.graph.name ?? "Workflow run"}</strong><span>{formatDate(run.created)}</span></div></div>) : <Empty title="No executions yet" detail="Publish and run a workflow to view its recorded results." />}</div></div>
          {canEdit && <div className="quickstart"><span className="quickstart-icon"><Sparkles size={23} /></span><div><h2>Try the lead triage example</h2><p>Inspect the trigger, route high priority leads and simulate notifications.</p></div><Button onClick={() => openEditor({ source: "sample" })}>Open sample <ArrowRight size={15} /></Button></div>}
        </>}
        {section === "workflows" && <WorkflowLibrary items={flows.data ?? []} loading={flows.isPending} error={flows.error?.message} canEdit={canEdit} projectId={project.id} open={openEditor} refresh={refresh} />}
        {section === "runs" && <RunHistory items={runs.data ?? []} loading={runs.isPending} error={runs.error?.message} workflows={flows.data ?? []} />}
        {section === "team" && <Team workspace={workspace} incoming={inviteQuery.data ?? []} accept={acceptInvite} />}
        {section === "settings" && <SettingsPage workspace={workspace} project={project} onRefresh={() => workspaceQuery.refetch()} onCreateWorkspace={() => { setName(""); setDialog("workspace"); }} onCreateProject={() => { setName(""); setDialog("project"); }} />}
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

function RunHistory({ items, workflows, loading, error }: { items: Run[]; workflows: Saved[]; loading: boolean; error?: string }) {
  const [selectedId, setSelected] = useState<string>();
  const selected = items.find((item) => item.id === selectedId);
  return <><SectionTitle title="Executions" description="Inspect recorded execution snapshots and node results." /><div className="history-layout"><div className="content-card"><div className="card-heading"><h2>Run history</h2><span>{items.length} recent records</span></div>{error && <p role="alert">{error}</p>}{loading ? <p className="p-5">Loading…</p> : !items.length ? <Empty title="No run history" detail="Published workflow executions will appear here." /> : items.map((run) => <button key={run.id} className={`run-row ${selectedId === run.id ? "chosen" : ""}`} onClick={() => setSelected(run.id)}><CheckCircle2 size={19} className="success-icon" /><div><strong>{workflows.find((flow) => flow.id === run.flow)?.graph.name ?? "Archived workflow"}</strong><span>{formatDate(run.created)} · v{run.revision}</span></div><ArrowRight size={17} /></button>)}</div><div className="content-card"><div className="card-heading"><h2>Execution detail</h2>{selected && <span className="success-pill">Completed</span>}</div>{selected ? <div className="run-detail"><div className="detail-line"><Clock size={15} />{formatDate(selected.created)}<span>Revision {selected.revision}</span></div><p className="muted">Run ID {selected.id}</p><h3>Steps</h3>{selected.result.steps.map((step, index) => <div className="execution-step" key={`${step.id}-${index}`}><CheckCircle2 size={18} className="success-icon" /><div><strong>{step.label}</strong><p>{step.message}</p></div></div>)}<h3>Output</h3><pre>{JSON.stringify(selected.result.output, null, 2)}</pre></div> : <Empty title="Select an execution" detail="The original node results and workflow revision will appear here." />}</div></div></>;
}

function Team({ workspace, incoming, accept }: { workspace: Workspace; incoming: Invitation[]; accept: (invite: Invitation) => Promise<void> }) {
  const owner = workspace.role === "owner";
  const members = useQuery({ queryKey: ["members", workspace.id], queryFn: () => api<Member[]>(`/v1/workspaces/${workspace.id}/memberships`) });
  const invites = useQuery({ queryKey: ["invitations", workspace.id], enabled: owner, queryFn: () => api<Invitation[]>(`/v1/workspaces/${workspace.id}/invitations`) });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("editor");
  const base = `/v1/workspaces/${workspace.id}`;
  async function action(fn: () => Promise<void>) { setError(""); setBusy(true); try { await fn(); await Promise.all([members.refetch(), owner ? invites.refetch() : Promise.resolve()]); } catch (err) { setError((err as Error).message); } finally { setBusy(false); } }
  return <><SectionTitle title="People & access" description={`Manage membership in ${workspace.name}.`} />{(error || members.error) && <p role="alert">{error || members.error?.message}</p>}{incoming.length > 0 && <div className="content-card"><div className="card-heading"><h2>Your invitations</h2></div>{incoming.map((invitation) => <div key={invitation.id} className="member-row"><Mail size={18} /><div><strong>{invitation.workspace_name}</strong><span>Invited as {invitation.role}</span></div><Button className="primary" onClick={() => accept(invitation)}>Accept invitation</Button></div>)}</div>}<div className="content-card"><div className="card-heading"><div><h2>Workspace members</h2><p>Members can access projects according to their workspace role.</p></div><span>{members.data?.length ?? 0} members</span></div>{members.isPending ? <p className="p-5">Loading members…</p> : members.data?.map((member) => <div className="member-row" key={member.id}><span className="avatar">{member.username.slice(0, 2).toUpperCase()}</span><div><strong>{member.username}</strong><span>{member.role}</span></div>{owner && member.role !== "owner" ? <><select aria-label={`Role for ${member.username}`} value={member.role} disabled={busy} onChange={(e) => action(async () => { await api(`${base}/memberships/${member.id}`, { role: e.target.value }, "PATCH"); })}><option value="editor">Editor</option><option value="viewer">Viewer</option></select><Button disabled={busy} onClick={() => { if (confirm(`Revoke ${member.username}'s workspace access?`)) void action(async () => { await api(`${base}/memberships/${member.id}`, undefined, "DELETE"); }); }}>Revoke</Button></> : <span className="role-pill">{member.role}</span>}</div>)}</div>{owner && <div className="content-card invite-card"><div className="card-heading"><div><h2>Invite a teammate</h2><p>Invitations appear in the recipient’s fnF account and expire after seven days.</p></div></div><form className="inline-form" onSubmit={(event) => { event.preventDefault(); void action(async () => { await api(`${base}/invitations`, { username, role }); setUsername(""); }); }}><label>Username<input required pattern="[A-Za-z0-9_\-]{3,40}" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" /></label><label>Role<select value={role} onChange={(e) => setRole(e.target.value as "editor" | "viewer")}><option value="editor">Editor</option><option value="viewer">Viewer</option></select></label><Button className="primary" disabled={busy}><Plus size={16} /> Invite</Button></form>{invites.data?.filter((invite) => invite.state === "pending" && invite.expires * 1000 > Date.now()).map((invite) => <div className="member-row" key={invite.id}><Mail size={18} /><div><strong>{invite.username}</strong><span>Pending · {invite.role}</span></div><Button disabled={busy} onClick={() => action(async () => { await api(`${base}/invitations/${invite.id}`, undefined, "DELETE"); })}>Cancel invitation</Button></div>)}</div>}</>;
}

function SettingsPage({ workspace, project, onRefresh, onCreateWorkspace, onCreateProject }: { workspace: Workspace; project: Project; onRefresh: () => Promise<unknown>; onCreateWorkspace: () => void; onCreateProject: () => void }) {
  const owner = workspace.role === "owner";
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [workspaceName, setWorkspaceName] = useState(workspace.name);
  const [projectName, setProjectName] = useState(project.name);
  async function rename(type: "workspace" | "project") { setBusy(true); setError(""); setMessage(""); try { await api(`/v1/workspaces/${workspace.id}${type === "project" ? `/projects/${project.id}` : ""}`, { name: type === "workspace" ? workspaceName : projectName }, "PATCH"); await onRefresh(); setMessage("Changes saved."); } catch (err) { setError((err as Error).message); } finally { setBusy(false); } }
  return <><SectionTitle title="Settings" description="Manage the active workspace and its projects." action={<Button className="primary" onClick={onCreateWorkspace}><Plus size={16} /> New workspace</Button>} />{error && <p role="alert">{error}</p>}{message && <p className="ok" role="status">{message}</p>}<div className="content-card"><div className="card-heading"><div><h2>Workspace details</h2><p>Current role: {workspace.role}</p></div></div><form className="settings-form" onSubmit={(e) => { e.preventDefault(); void rename("workspace"); }}><label>Workspace name<input value={workspaceName} required maxLength={100} disabled={!owner} onChange={(e) => setWorkspaceName(e.target.value)} /></label>{owner && <Button disabled={busy} className="primary">Save workspace</Button>}</form></div><div className="content-card"><div className="card-heading"><h2>Projects</h2>{owner && <Button onClick={onCreateProject}><FolderPlus size={16} /> New project</Button>}</div>{workspace.projects.map((item) => <div className="member-row" key={item.id}><FolderPlus size={18} /><div><strong>{item.name}</strong><span>{item.id === project.id ? "Active project" : "Project"}</span></div></div>)}<form className="settings-form" onSubmit={(e) => { e.preventDefault(); void rename("project"); }}><label>Active project name<input required maxLength={100} disabled={!owner} value={projectName} onChange={(e) => setProjectName(e.target.value)} /></label>{owner && <Button className="primary" disabled={busy}>Save project</Button>}</form></div></>;
}
