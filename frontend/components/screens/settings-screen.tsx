"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock, FolderPlus, KeyRound, Lock, Mail, Plus, Search, Shield } from "lucide-react";
import { api } from "@/lib/studio";
import { Button } from "../ui/button";

type Project = { id: string; name: string; workspace_id: string };
type Role = "owner" | "editor" | "viewer";
type Workspace = { id: string; name: string; personal: boolean; role: Role; projects: Project[] };
type Member = { id: string; username: string; role: Role };
type Invitation = {
  id: string;
  username: string;
  role: Role;
  workspace_name?: string;
  workspace_id: string;
  state: string;
  expires: number;
};

type SettingsTab = "general" | "members" | "projects" | "keys" | "security";

const roleDescriptions: Record<string, string> = {
  owner: "Everything, including billing",
  admin: "Publish, connect, invite",
  editor: "Edit drafts, run tests",
  viewer: "Read-only access",
};

const roleMatrix = [
  ["Edit a draft", "Yes", "Yes", "No", "No"],
  ["Publish a version", "Yes", "No", "No", "No"],
  ["Use a connection", "Yes", "Yes", "Yes", "No"],
  ["Read a secret", "No", "No", "No", "No"],
  ["Retry or cancel a run", "Yes", "No", "Yes", "No"],
];

export function SettingsScreen({
  workspace,
  project,
  incoming,
  accept,
  onRefresh,
  onCreateWorkspace,
  onCreateProject,
  onOpenBilling,
  onOpenAdmin,
  initialTab = "members",
}: {
  workspace: Workspace;
  project: Project;
  incoming: Invitation[];
  accept: (invite: Invitation) => Promise<void>;
  onRefresh: () => Promise<unknown>;
  onCreateWorkspace: () => void;
  onCreateProject: () => void;
  onOpenBilling: () => void;
  onOpenAdmin: () => void;
  initialTab?: SettingsTab;
}) {
  const owner = workspace.role === "owner";
  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "pending">("all");
  const [showInvite, setShowInvite] = useState(false);

  const members = useQuery({
    queryKey: ["members", workspace.id],
    queryFn: () => api<Member[]>(`/v1/workspaces/${workspace.id}/memberships`),
  });
  const invites = useQuery({
    queryKey: ["invitations", workspace.id],
    enabled: owner,
    queryFn: () => api<Invitation[]>(`/v1/workspaces/${workspace.id}/invitations`),
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<"editor" | "viewer">("editor");
  const [workspaceName, setWorkspaceName] = useState(workspace.name);
  const [projectName, setProjectName] = useState(project.name);

  const base = `/v1/workspaces/${workspace.id}`;

  async function runAction(fn: () => Promise<void>) {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await fn();
      await Promise.all([
        members.refetch(),
        owner ? invites.refetch() : Promise.resolve(),
      ]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function rename(type: "workspace" | "project") {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api(
        `/v1/workspaces/${workspace.id}${type === "project" ? `/projects/${project.id}` : ""}`,
        { name: type === "workspace" ? workspaceName : projectName },
        "PATCH",
      );
      await onRefresh();
      setMessage("Changes saved.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const activeInvites =
    invites.data?.filter((inv) => inv.state === "pending" && inv.expires * 1000 > Date.now()) ?? [];

  const filteredMembers = (members.data ?? []).filter((m) =>
    m.username.toLowerCase().includes(search.toLowerCase()),
  );
  const filteredInvites = activeInvites.filter((inv) =>
    inv.username.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="settings-shell settings-reference-layout">
      <nav className="settings-nav" aria-label="Settings sections">
        <span className="settings-group-label">Workspace</span>
        <button type="button" className={tab === "general" ? "active" : ""} onClick={() => setTab("general")}>
          General
        </button>
        <button type="button" className={tab === "members" ? "active" : ""} onClick={() => setTab("members")}>
          Members &amp; roles
        </button>
        <button type="button" className={tab === "projects" ? "active" : ""} onClick={() => setTab("projects")}>
          Projects &amp; environments
        </button>
        <button type="button" className={tab === "keys" ? "active" : ""} onClick={() => setTab("keys")}>
          API keys
        </button>
        <button type="button" className={tab === "security" ? "active" : ""} onClick={() => setTab("security")}>
          Security
        </button>

        <span className="settings-group-label" style={{ marginTop: 18 }}>Organisation</span>
        <button type="button" onClick={onOpenBilling}>Billing &amp; plan</button>
        <button type="button" onClick={onOpenBilling}>Usage</button>
        <button type="button" onClick={onOpenAdmin}>Audit log</button>
      </nav>

      <div className="settings-main settings-reference-main">
        {(error || members.error) && <p role="alert">{error || members.error?.message}</p>}
        {message && <p className="ok" role="status">{message}</p>}

        {tab === "members" && (
          <>
            <div className="section-heading settings-reference-heading">
              <div>
                <h1>Members &amp; roles</h1>
                <p>
                  {members.data?.length ?? 0} member{(members.data?.length ?? 0) === 1 ? "" : "s"}
                  {activeInvites.length > 0 ? `, ${activeInvites.length} invitation pending` : ""}.
                  {" "}Roles apply to this workspace only.
                </p>
              </div>
              {owner && (
                <Button className="primary" onClick={() => setShowInvite(!showInvite)}>
                  <Plus size={16} /> Invite member
                </Button>
              )}
            </div>

            {incoming.length > 0 && (
              <div className="content-card">
                <div className="card-heading"><h2>Your invitations</h2></div>
                {incoming.map((inv) => (
                  <div key={inv.id} className="member-row">
                    <Mail size={18} />
                    <div>
                      <strong>{inv.workspace_name}</strong>
                      <span>Invited as {inv.role}</span>
                    </div>
                    <Button className="primary" onClick={() => accept(inv)}>Accept invitation</Button>
                  </div>
                ))}
              </div>
            )}

            {owner && showInvite && (
              <div className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>Invite a teammate</h2>
                    <p>Invitations appear in the recipient&apos;s fnF account and expire after seven days.</p>
                  </div>
                </div>
                <form
                  className="inline-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void runAction(async () => {
                      await api(`${base}/invitations`, { username, role });
                      setUsername("");
                      setShowInvite(false);
                      setMessage("Invitation sent.");
                    });
                  }}
                >
                  <label>
                    Username
                    <input
                      required
                      pattern="[A-Za-z0-9_\-.]{3,40}"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="username"
                    />
                  </label>
                  <label>
                    Role
                    <select value={role} onChange={(e) => setRole(e.target.value as "editor" | "viewer")}>
                      <option value="editor">Editor</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  </label>
                  <Button className="primary" disabled={busy}>
                    <Plus size={15} /> Send invite
                  </Button>
                </form>
              </div>
            )}

            <div className="content-card settings-members-card">
              <div className="list-toolbar">
                <div className="search-field">
                  <Search size={16} />
                  <input
                    aria-label="Search members"
                    placeholder="Search members"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="seg-tabs" style={{ width: "auto" }}>
                  <button type="button" className={filter === "all" ? "active-tab" : ""} onClick={() => setFilter("all")}>All</button>
                  <button type="button" className={filter === "active" ? "active-tab" : ""} onClick={() => setFilter("active")}>Active</button>
                  <button type="button" className={filter === "pending" ? "active-tab" : ""} onClick={() => setFilter("pending")}>Pending</button>
                </div>
              </div>

              <div className="table-scroll">
                <table className="app-table">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Role</th>
                      <th>Can do</th>
                      <th>Last active</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {filter !== "pending" &&
                      filteredMembers.map((member) => (
                        <tr key={member.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                              <span className="avatar">{member.username.slice(0, 2).toUpperCase()}</span>
                              <div>
                                <strong>{member.username}</strong>
                                <small style={{ display: "block", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>
                                  {member.username}@workspace.local
                                </small>
                              </div>
                            </div>
                          </td>
                          <td>
                            {owner && member.role !== "owner" ? (
                              <select
                                aria-label={`Role for ${member.username}`}
                                value={member.role}
                                disabled={busy}
                                onChange={(e) =>
                                  void runAction(async () => {
                                    await api(`${base}/memberships/${member.id}`, { role: e.target.value }, "PATCH");
                                  })
                                }
                              >
                                <option value="editor">Editor</option>
                                <option value="viewer">Viewer</option>
                              </select>
                            ) : (
                              <span className={member.role === "owner" ? "success-pill" : "pill-neutral"}>
                                {member.role}
                              </span>
                            )}
                          </td>
                          <td>{roleDescriptions[member.role] ?? "Workspace access"}</td>
                          <td className="muted">Active</td>
                          <td style={{ textAlign: "right" }}>
                            {owner && member.role !== "owner" ? (
                              <Button
                                size="sm"
                                disabled={busy}
                                onClick={() => {
                                  if (confirm(`Revoke ${member.username}'s workspace access?`)) {
                                    void runAction(async () => {
                                      await api(`${base}/memberships/${member.id}`, undefined, "DELETE");
                                    });
                                  }
                                }}
                              >
                                Remove
                              </Button>
                            ) : (
                              <span className="muted">—</span>
                            )}
                          </td>
                        </tr>
                      ))}

                    {filter !== "active" &&
                      filteredInvites.map((invite) => (
                        <tr key={invite.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                              <span className="avatar">{invite.username.slice(0, 2).toUpperCase()}</span>
                              <div>
                                <strong>{invite.username}</strong>
                                <small style={{ display: "block", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>
                                  Invited · pending acceptance
                                </small>
                              </div>
                            </div>
                          </td>
                          <td><span className="pill-warn">Pending</span></td>
                          <td>{invite.role} when accepted</td>
                          <td className="muted">—</td>
                          <td style={{ textAlign: "right" }}>
                            <Button
                              size="sm"
                              disabled={busy}
                              onClick={() =>
                                void runAction(async () => {
                                  await api(`${base}/invitations/${invite.id}`, undefined, "DELETE");
                                })
                              }
                            >
                              Revoke
                            </Button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="dashboard-columns settings-reference-lower">
              <div className="content-card settings-permissions-card">
                <div className="card-heading"><h2>What each role can do</h2></div>
                <div className="table-scroll">
                  <table className="app-table">
                    <thead>
                      <tr>
                        <th>Permission</th>
                        <th>Admin</th>
                        <th>Editor</th>
                        <th>Operator</th>
                        <th>Viewer</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roleMatrix.map(([perm, a, e, o, v]) => (
                        <tr key={perm}>
                          <td><strong>{perm}</strong></td>
                          <td className={a === "Yes" ? "ok-text" : "muted"}>{a}</td>
                          <td className={e === "Yes" ? "ok-text" : "muted"}>{e}</td>
                          <td className={o === "Yes" ? "ok-text" : "muted"}>{o}</td>
                          <td className={v === "Yes" ? "ok-text" : "muted"}>{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="settings-security-notes">
                <div className="content-card">
                  <div className="callout-info" style={{ borderTop: 0 }}>
                    <Lock size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong style={{ display: "block", marginBottom: 4, color: "var(--fg)" }}>
                        No role can read a secret
                      </strong>
                      Not even the owner. A connection&apos;s token resolves inside the worker at
                      the moment of use and never reaches a browser or an API response.
                    </div>
                  </div>
                </div>
                <div className="content-card">
                  <div className="panel-body" style={{ padding: 16 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <Clock size={16} style={{ flexShrink: 0, marginTop: 2, color: "var(--fg-subtle)" }} />
                      <div>
                        <strong style={{ display: "block", fontSize: 13.5, marginBottom: 4 }}>
                          Revoking takes effect immediately
                        </strong>
                        <p style={{ fontSize: 12.5 }}>
                          Open sessions are closed and any live run subscription is dropped within
                          seconds.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === "general" && (
          <>
            <div className="section-heading">
              <div>
                <h1>General settings</h1>
                <p>Manage the active workspace details.</p>
              </div>
              <Button className="primary" onClick={onCreateWorkspace}>
                <Plus size={16} /> New workspace
              </Button>
            </div>
            <div className="content-card">
              <div className="card-heading">
                <div><h2>Workspace details</h2><p>Current role: {workspace.role}</p></div>
              </div>
              <form
                className="settings-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void rename("workspace");
                }}
              >
                <label>
                  Workspace name
                  <input
                    value={workspaceName}
                    required
                    maxLength={100}
                    disabled={!owner}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                  />
                </label>
                {owner && <Button disabled={busy} className="primary">Save workspace</Button>}
              </form>
            </div>
          </>
        )}

        {tab === "projects" && (
          <>
            <div className="section-heading">
              <div>
                <h1>Projects &amp; environments</h1>
                <p>Projects scope workflows, connections and deployments.</p>
              </div>
              {owner && (
                <Button className="primary" onClick={onCreateProject}>
                  <FolderPlus size={16} /> New project
                </Button>
              )}
            </div>
            <div className="content-card">
              <div className="card-heading"><h2>Projects</h2></div>
              {workspace.projects.map((item) => (
                <div className="member-row" key={item.id}>
                  <FolderPlus size={18} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.id === project.id ? "Active project" : "Project"}</span>
                  </div>
                </div>
              ))}
              <form
                className="settings-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void rename("project");
                }}
              >
                <label>
                  Active project name
                  <input
                    required
                    maxLength={100}
                    disabled={!owner}
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                  />
                </label>
                {owner && <Button className="primary" disabled={busy}>Save project</Button>}
              </form>
            </div>
          </>
        )}

        {tab === "keys" && (
          <>
            <div className="section-heading">
              <div><h1>API keys</h1><p>Scoped tokens for triggers and external automation.</p></div>
            </div>
            <div className="content-card">
              <div className="panel-body">
                <div className="member-row" style={{ padding: "12px 0" }}>
                  <KeyRound size={18} />
                  <div><strong>Workspace trigger key</strong><span>Read &amp; trigger · scoped to {project.name}</span></div>
                  <span className="success-pill">Active</span>
                </div>
                <p className="muted">Keys are hashed at rest. Rotate or create new keys from the Admin SDK panel.</p>
              </div>
            </div>
          </>
        )}

        {tab === "security" && (
          <>
            <div className="section-heading">
              <div><h1>Security</h1><p>Session isolation and worker secret handling.</p></div>
            </div>
            <div className="content-card">
              <div className="callout-info" style={{ borderTop: 0 }}>
                <Shield size={16} />
                <div>
                  <strong style={{ display: "block", marginBottom: 4, color: "var(--fg)" }}>
                    Workspaces are hard-isolated
                  </strong>
                  A member of one workspace cannot read another&apos;s workflows, use its
                  connections, or see its run history — enforced at the API and database row.
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
