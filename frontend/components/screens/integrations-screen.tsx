"use client";

import { useState } from "react";
import { Check, Copy, Lock, Plus, RefreshCw, Search, Webhook, X } from "lucide-react";
import { Button } from "../ui/button";

type Connection = {
  id: string;
  name: string;
  detail: string;
  status: "expired" | "healthy" | "live";
};

function ConnectionLogo({ id }: { id: Connection["id"] }) {
  if (id === "sheets") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#188038" d="M5 2h9l5 5v15H5z"/><path fill="#34a853" d="M14 2v5h5z"/><path fill="none" stroke="#fff" strokeWidth="1.35" d="M8 11h8M8 14h8M8 17h8M11 10.5v7M14 10.5v7"/></svg>;
  if (id === "slack") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#36c5f0" d="M8.2 2.2a2 2 0 0 1 2 2v4h-2a2 2 0 1 1 0-4h2v-2a2 2 0 0 1 2-2z" transform="rotate(90 10.2 4.2)"/><path fill="#2eb67d" d="M21.8 8.2a2 2 0 0 1-2 2h-4v-2a2 2 0 1 1 4 0v2h2a2 2 0 0 1 2 2z" transform="rotate(90 19.8 10.2)"/><path fill="#ecb22e" d="M15.8 21.8a2 2 0 0 1-2-2v-4h2a2 2 0 1 1 0 4h-2v2a2 2 0 0 1-2 2z" transform="rotate(90 13.8 19.8)"/><path fill="#e01e5a" d="M2.2 15.8a2 2 0 0 1 2-2h4v2a2 2 0 1 1-4 0v-2h-2a2 2 0 0 1-2-2z" transform="rotate(90 4.2 13.8)"/></svg>;
  if (id === "gmail") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M3 6.5v11a2 2 0 0 0 2 2h2V9z"/><path fill="#34a853" d="M17 19.5h2a2 2 0 0 0 2-2v-11l-4 3z"/><path fill="#ea4335" d="M5 4.5a2 2 0 0 0-2 2l9 7 9-7a2 2 0 0 0-2-2l-7 5.2z"/><path fill="#fbbc04" d="M7 9v10.5h10V9l-5 3.9z"/></svg>;
  if (id === "hubspot") return <svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#f4763f" strokeWidth="2"><circle cx="10" cy="13" r="4"/><path d="M13 10l4-4m-1-2h3v3M14 13h5m-1-1v2"/></g><circle cx="18" cy="5" r="2" fill="#f4763f"/><circle cx="19" cy="13" r="2" fill="#f4763f"/><circle cx="18" cy="16" r="1" fill="#f4763f"/></svg>;
  if (id === "stripe") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#635bff"/><path fill="#fff" d="M12.8 7c-2.5 0-4 1.2-4 3.1 0 3.2 4.7 2.7 4.7 4 0 .4-.4.7-1.2.7-1.1 0-2.5-.4-3.5-1v3c1.2.5 2.4.7 3.6.7 2.6 0 4.1-1.2 4.1-3.2 0-3.3-4.8-2.7-4.8-4 0-.4.4-.6 1.1-.6 1 0 2.2.3 3.2.8V7.7c-1-.4-2.1-.7-3.2-.7z"/></svg>;
  if (id === "resend") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#111"/><path fill="#fff" d="M6 17V7h5.4c3.5 0 5.6 1.8 5.6 4.8S14.9 17 11.4 17zm3-2.5h2.2c1.8 0 2.8-.9 2.8-2.7s-1-2.7-2.8-2.7H9z"/></svg>;
  return <span className="connection-logo-initial" aria-hidden="true">{id.slice(0, 2).toUpperCase()}</span>;
}

const initialConnections: Connection[] = [
  { id: "sheets", name: "Google Sheets", detail: "Token expired 2 days ago · 2 workflows affected", status: "expired" },
  { id: "slack", name: "Slack · Acme workspace", detail: "chat:write, channels:read · used by 4 workflows", status: "healthy" },
  { id: "gmail", name: "Gmail · ops@acme.example", detail: "readonly, modify · used by 2 workflows", status: "healthy" },
  { id: "hubspot", name: "HubSpot", detail: "crm.objects.contacts · used by 1 workflow", status: "healthy" },
  { id: "stripe", name: "Stripe · live key", detail: "refunds:write · used by 1 workflow", status: "live" },
  { id: "resend", name: "Resend", detail: "API key · used by 2 workflows", status: "healthy" },
  { id: "notion", name: "Notion · Acme workspace", detail: "Pages and databases · used by 1 workflow", status: "healthy" },
  { id: "airtable", name: "Airtable · Sales pipeline", detail: "Records: read, write · used by 2 workflows", status: "healthy" },
  { id: "salesforce", name: "Salesforce", detail: "CRM access · used by 1 workflow", status: "healthy" },
  { id: "teams", name: "Microsoft Teams", detail: "Messages and channels · used by 1 workflow", status: "healthy" },
  { id: "github", name: "GitHub · fnf", detail: "Repository events · used by 1 workflow", status: "healthy" },
  { id: "drive", name: "Google Drive", detail: "Files and folders · used by 2 workflows", status: "healthy" },
];

const triggers = [
  { id: "t1", name: "New lead webhook", meta: "POST /hook/ac3f91…/lead-triage", state: "Enabled", stat: "1,284 events today" },
  { id: "t2", name: "Invoice sweep", meta: "0 9 * * 1-5 · Asia/Kolkata", state: "Enabled", stat: "Next 26 Dec 09:00" },
  { id: "t3", name: "Refund request form", meta: "fnf.app/f/acme-refund", state: "Enabled", stat: "9 submissions today" },
  { id: "t4", name: "Manual · Welcome sequence", meta: "Run button, operators and above", state: "Enabled", stat: "3 manual runs today" },
  { id: "t5", name: "Churn digest · weekly", meta: "0 8 * * 1 · Asia/Kolkata", state: "Paused", stat: "Workflow never published" },
];

export function IntegrationsScreen() {
  const [tab, setTab] = useState<"connections" | "triggers">("connections");
  const [search, setSearch] = useState("");
  const [connections, setConnections] = useState(initialConnections);
  const [visibleCount, setVisibleCount] = useState(6);
  const [reconnected, setReconnected] = useState(false);
  const [dedupKey, setDedupKey] = useState("body.email + body.created_at");
  const [dedupWindow, setDedupWindow] = useState("24 hours");
  const [authMode, setAuthMode] = useState("HMAC signature header");
  const [rateLimit, setRateLimit] = useState("200 requests per minute");
  const [savedTrigger, setSavedTrigger] = useState(false);

  const filtered = connections.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const visibleConnections = search ? filtered : filtered.slice(0, visibleCount);

  function handleReconnect() {
    setConnections((prev) =>
      prev.map((c) => (c.id === "sheets" ? { ...c, status: "healthy", detail: "Reconnected · used by 2 workflows" } : c)),
    );
    setReconnected(true);
  }

  return (
    <div className="integrations-screen">
      <div className="section-heading integrations-heading">
        <div>
          <h1>{tab === "connections" ? "Connections" : "Triggers"}</h1>
          <p>
            {tab === "connections"
              ? "Six accounts connected in this workspace · tokens stay sealed inside the worker."
              : "How a run starts. Every trigger carries a stable key, so the same event never starts two runs."}
          </p>
        </div>
        <div className="button-group">
          <div className="seg-tabs" style={{ minWidth: 230 }}>
            <button type="button" className={tab === "connections" ? "active-tab" : ""} onClick={() => setTab("connections")}>
              Connections
            </button>
            <button type="button" className={tab === "triggers" ? "active-tab" : ""} onClick={() => setTab("triggers")}>
              Triggers
            </button>
          </div>
          <Button className="primary">
            <Plus size={16} /> {tab === "connections" ? "Connect an account" : "Add a trigger"}
          </Button>
        </div>
      </div>

      {tab === "connections" ? (
        <div className="split-2 integrations-grid">
          <div className="content-card connections-list-card">
            <div className="list-toolbar">
              <div className="search-field">
                <Search size={16} />
                <input placeholder="Search 148 apps" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <span>Scoped to workspace</span>
            </div>

            {visibleConnections.map((conn) => (
              <div key={conn.id} className={`workflow-row ${conn.status === "expired" ? "row-danger" : ""}`}>
                <span className="row-icon connection-logo">
                  <ConnectionLogo id={conn.id} />
                </span>
                <span>
                  <strong>{conn.name}</strong>
                  <small>{conn.detail}</small>
                </span>
                {conn.status === "expired" ? (
                  <Button size="sm" className="primary" onClick={handleReconnect}>
                    Reconnect
                  </Button>
                ) : conn.status === "live" ? (
                  <span className="pill-warn">Live money</span>
                ) : (
                  <span className="success-pill">Healthy</span>
                )}
              </div>
            ))}

            {!search && visibleCount < connections.length && (
              <button className="load-more-connections" type="button" onClick={() => setVisibleCount((count) => Math.min(count + 6, connections.length))}>
                <Plus size={15} /> Load more <span>{connections.length - visibleCount} remaining</span>
              </button>
            )}

            <div className="callout-info">
              <Lock size={15} />
              <span>
                <strong>A token never leaves the worker.</strong> It is sealed with a key fnF cannot
                read on its own, unsealed inside the activity at the moment of the call, and never
                written to a log or API response.
              </span>
            </div>
          </div>

          <div className="content-card reconnect-card">
            <div className="card-heading">
              <div>
                <h2>Reconnect Google Sheets</h2>
                <p>Step 2 of 4</p>
              </div>
              {reconnected && <span className="success-pill">Connected</span>}
            </div>
            <div className="panel-body">
              <div className="wizard-step done">
                <span className="wizard-num"><Check size={14} /></span>
                <div>
                  <strong>Choose the account</strong>
                  <small>ops@acme.example</small>
                </div>
              </div>
              <div className="wizard-step active">
                <span className="wizard-num">2</span>
                <div>
                  <strong>Review what fnF will be able to do</strong>
                  <ul className="scope-list">
                    <li><Check size={14} className="ok-text" /> Read and append rows in spreadsheets you pick</li>
                    <li><Check size={14} className="ok-text" /> See the names of files in your Drive</li>
                    <li><X size={14} className="danger-text" /> Not: delete files, change sharing, or read other content</li>
                  </ul>
                </div>
              </div>
              <div className="callout-warn">
                <span>
                  You are reconnecting a credential two live workflows depend on. Their runs resume
                  on the next event — nothing is replayed automatically.
                </span>
              </div>
              <div className="wizard-step">
                <span className="wizard-num">3</span>
                <div>
                  <strong>Sign in at Google</strong>
                  <small>Opens Google&apos;s own page. fnF never sees your password.</small>
                </div>
              </div>
              <div className="wizard-step">
                <span className="wizard-num">4</span>
                <div>
                  <strong>Confirm with a test call</strong>
                  <small>Reads one row. No workflow runs.</small>
                </div>
              </div>
              <Button className="primary w-full" onClick={handleReconnect}>
                <RefreshCw size={15} /> {reconnected ? "Reconnected" : "Continue to Google"}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="split-2 integrations-grid triggers-grid">
          <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
            <div className="content-card">
              <div className="card-heading">
                <h2>Active in this project</h2>
                <span>4 of 5 enabled</span>
              </div>
              {triggers.map((t) => (
                <div key={t.id} className="workflow-row">
                  <span className="row-icon"><Webhook size={17} /></span>
                  <span>
                    <strong>{t.name}</strong>
                    <small>{t.meta}</small>
                  </span>
                  <div style={{ textAlign: "right" }}>
                    <span className={t.state === "Enabled" ? "success-pill" : "pill-neutral"}>{t.state}</span>
                    <small style={{ display: "block", marginTop: 4 }}>{t.stat}</small>
                  </div>
                </div>
              ))}
            </div>

            <div className="content-card">
              <div className="card-heading">
                <h2>Recent deliveries</h2>
                <Button size="sm">Replay selected</Button>
              </div>
              <div className="workflow-row">
                <span className="row-icon"><Check size={16} /></span>
                <span><strong>evt_9a71c2 · 200</strong><small>priya@northwind.example → run_8f2c41ab</small></span>
                <span className="muted">18:04:11</span>
              </div>
              <div className="workflow-row">
                <span className="row-icon"><RefreshCw size={16} /></span>
                <span><strong>evt_9a71c2 · duplicate</strong><small>Same key arrived twice. No second run was started.</small></span>
                <span className="muted">18:04:12</span>
              </div>
            </div>
          </div>

          <div className="content-card">
            <div className="card-heading">
              <div>
                <h2>New lead webhook</h2>
                <p>Editing changes the trigger, not the published version</p>
              </div>
            </div>
            <div className="panel-body">
              <label>
                Endpoint
                <div style={{ display: "flex", gap: 8 }}>
                  <input readOnly value="/hook/ac3f91a0/lead-triage" />
                  <Button size="sm" aria-label="Copy endpoint"><Copy size={14} /></Button>
                </div>
              </label>
              <label>
                Deduplication key
                <input value={dedupKey} onChange={(e) => setDedupKey(e.target.value)} />
                <span className="field-hint">Two events with the same key inside the window start one run.</span>
              </label>
              <label>
                Deduplication window
                <select value={dedupWindow} onChange={(e) => setDedupWindow(e.target.value)}>
                  <option>24 hours</option>
                  <option>1 hour</option>
                  <option>7 days</option>
                </select>
              </label>
              <label>
                Authentication
                <select value={authMode} onChange={(e) => setAuthMode(e.target.value)}>
                  <option>HMAC signature header</option>
                  <option>Bearer token</option>
                </select>
              </label>
              <label>
                Rate limit
                <input value={rateLimit} onChange={(e) => setRateLimit(e.target.value)} />
              </label>
              <div className="callout-info">
                <span>fnF answers 202 the moment the event and the run are committed together.</span>
              </div>
              {savedTrigger && <p className="ok">Trigger settings saved.</p>}
              <div className="button-group">
                <Button className="primary" style={{ flex: 1 }} onClick={() => setSavedTrigger(true)}>
                  Save trigger
                </Button>
                <Button>Pause</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
