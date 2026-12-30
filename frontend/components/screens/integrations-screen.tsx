"use client";

import { useState } from "react";
import { Check, Copy, Lock, Plug, Plus, RefreshCw, Search, Webhook, X } from "lucide-react";
import { Button } from "../ui/button";

type Connection = {
  id: string;
  name: string;
  detail: string;
  status: "expired" | "healthy" | "live";
};

const initialConnections: Connection[] = [
  { id: "sheets", name: "Google Sheets", detail: "Token expired 2 days ago · 2 workflows affected", status: "expired" },
  { id: "slack", name: "Slack · Acme workspace", detail: "chat:write, channels:read · used by 4 workflows", status: "healthy" },
  { id: "gmail", name: "Gmail · ops@acme.example", detail: "readonly, modify · used by 2 workflows", status: "healthy" },
  { id: "hubspot", name: "HubSpot", detail: "crm.objects.contacts · used by 1 workflow", status: "healthy" },
  { id: "stripe", name: "Stripe · live key", detail: "refunds:write · used by 1 workflow", status: "live" },
  { id: "resend", name: "Resend", detail: "API key · used by 2 workflows", status: "healthy" },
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
  const [reconnected, setReconnected] = useState(false);
  const [dedupKey, setDedupKey] = useState("body.email + body.created_at");
  const [dedupWindow, setDedupWindow] = useState("24 hours");
  const [authMode, setAuthMode] = useState("HMAC signature header");
  const [rateLimit, setRateLimit] = useState("200 requests per minute");
  const [savedTrigger, setSavedTrigger] = useState(false);

  const filtered = connections.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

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

            {filtered.map((conn) => (
              <div key={conn.id} className={`workflow-row ${conn.status === "expired" ? "row-danger" : ""}`}>
                <span className="row-icon">
                  <Plug size={17} />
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
