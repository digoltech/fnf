"use client";

import { useState } from "react";
import { BookOpen, Code2, Download, KeyRound, Shield } from "lucide-react";
import { Button } from "../ui/button";

const templates = [
  { name: "Inbound lead to CRM", desc: "Form or webhook in, dedupe, enrich, score, route to an owner.", meta: "fnF · 8 steps", badge: "4.2k uses" },
  { name: "Invoice inbox to ledger", desc: "Read attachments, extract fields with AI, post to accounting, flag the odd ones.", meta: "fnF · 12 steps", badge: "2.8k uses" },
  { name: "Refund with sign-off", desc: "A request form, a policy check, a human approval, then the payment provider.", meta: "fnF · 6 steps", badge: "Live money" },
  { name: "Weekly churn digest", desc: "Pull usage, rank accounts at risk, write the summary, post it Monday morning.", meta: "Northwind · 9 steps", badge: "Shared by a partner" },
];

export function AdminScreen({ onOpenSample }: { onOpenSample: () => void }) {
  const [tab, setTab] = useState<"admin" | "marketplace">("admin");
  const [ssoOnly, setSsoOnly] = useState(true);
  const [twoApprovers, setTwoApprovers] = useState(true);
  const [redact30, setRedact30] = useState(false);
  const [embedKey, setEmbedKey] = useState("");

  return (
    <>
      <div className="section-heading">
        <div>
          <h1>{tab === "admin" ? "Admin console" : "Templates and embedding"}</h1>
          <p>
            {tab === "admin"
              ? "Organisation portfolio · everything that happens is written down."
              : "Start from somebody else's work, or put fnF inside your own product."}
          </p>
        </div>
        <div className="button-group">
          <div className="seg-tabs" style={{ minWidth: 250 }}>
            <button type="button" className={tab === "admin" ? "active-tab" : ""} onClick={() => setTab("admin")}>
              Admin console
            </button>
            <button type="button" className={tab === "marketplace" ? "active-tab" : ""} onClick={() => setTab("marketplace")}>
              Marketplace &amp; SDK
            </button>
          </div>
          {tab === "admin" && (
            <Button className="primary">
              <Download size={15} /> Export the audit log
            </Button>
          )}
        </div>
      </div>

      {tab === "admin" ? (
        <div className="dashboard-columns">
          <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
            <div className="content-card">
              <div className="card-heading">
                <h2>Workspaces</h2>
                <span>An agency sees every client here</span>
              </div>
              <div className="table-scroll">
                <table className="app-table">
                  <thead>
                    <tr><th>Workspace</th><th>Members</th><th>Workflows</th><th>Runs · 30 days</th><th>Health</th></tr>
                  </thead>
                  <tbody>
                    <tr><td><strong>Growth</strong><small style={{ display: "block" }}>Mumbai · 2 projects</small></td><td>5</td><td>14</td><td>38,412</td><td><span className="success-pill">Healthy</span></td></tr>
                    <tr><td><strong>Finance Ops</strong><small style={{ display: "block" }}>Frankfurt · 1 project</small></td><td>7</td><td>9</td><td>11,206</td><td><span className="pill-warn">2 expiring tokens</span></td></tr>
                    <tr><td><strong>Northwind (client)</strong><small style={{ display: "block" }}>Mumbai · 3 projects</small></td><td>6</td><td>21</td><td>52,840</td><td><span className="success-pill">Healthy</span></td></tr>
                    <tr><td><strong>Vertex (client)</strong><small style={{ display: "block" }}>Virginia · 1 project</small></td><td>5</td><td>6</td><td>3,119</td><td><span className="pill-danger">Over its run quota</span></td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="content-card">
              <div className="card-heading">
                <h2>Audit log</h2>
                <span>Append-only · 1 year · cannot be deleted</span>
              </div>
              {[
                ["RV", "Published Lead triage v7 to production", "Growth · 103.21.x.x · Chrome", "3 days ago"],
                ["S", "Reconnected Google Sheets · ops@acme.example", "Growth · scopes unchanged", "2 days ago"],
                ["TH", "Approved a refund of ₹3,100 to Vertex", "run_4a09e1c7 · step 4", "Yesterday"],
                ["!", "Four failed sign-in attempts for priya@acme.example", "Blocked at provider · no session issued", "2 h ago"],
              ].map(([init, title, sub, ago]) => (
                <div key={title} className="activity-row">
                  <span className="avatar">{init}</span>
                  <div>
                    <strong>{title}</strong>
                    <span>{sub}</span>
                  </div>
                  <span className="muted">{ago}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
            <div className="content-card">
              <div className="card-heading"><h2>Platform health</h2></div>
              <div className="panel-body">
                <div className="health-grid">
                  <div className="stat-box ok-box"><span>Worker queues</span><strong>3 healthy</strong></div>
                  <div className="stat-box ok-box"><span>Queue lag</span><strong>0.3s</strong></div>
                  <div className="stat-box warn-box"><span>Parked runs</span><strong>12</strong></div>
                  <div className="stat-box ok-box"><span>Uptime · 30 d</span><strong>99.98%</strong></div>
                </div>
              </div>
            </div>

            <div className="content-card">
              <div className="card-heading"><h2>Organisation policy</h2></div>
              <div className="panel-body">
                <label className="check-card">
                  <input type="checkbox" checked={ssoOnly} onChange={(e) => setSsoOnly(e.target.checked)} />
                  <div><strong>Single sign-on is required</strong><small style={{ display: "block" }}>Password sign-in is refused for every member</small></div>
                </label>
                <label className="check-card">
                  <input type="checkbox" checked={twoApprovers} onChange={(e) => setTwoApprovers(e.target.checked)} />
                  <div><strong>A live-money step needs two approvers</strong><small style={{ display: "block" }}>Applies across all workspaces</small></div>
                </label>
                <label className="check-card">
                  <input type="checkbox" checked={redact30} onChange={(e) => setRedact30(e.target.checked)} />
                  <div><strong>Redact payloads after 30 days</strong><small style={{ display: "block" }}>Keeps run structure, drops the data</small></div>
                </label>
              </div>
            </div>

            <div className="callout-info">
              <Shield size={16} />
              <span><strong>An admin can see that something happened, never the secret behind it.</strong></span>
            </div>
          </div>
        </div>
      ) : (
        <div className="split-2">
          <div className="content-card">
            <div className="card-heading">
              <h2>Marketplace</h2>
              <span className="pill-neutral">All templates</span>
            </div>
            <div className="panel-body">
              <div className="template-grid">
                {templates.map((t) => (
                  <button key={t.name} type="button" className="template-card" onClick={onOpenSample}>
                    <strong>{t.name}</strong>
                    <p>{t.desc}</p>
                    <div className="template-foot">
                      <span>{t.meta}</span>
                      <span className="success-pill">{t.badge}</span>
                    </div>
                  </button>
                ))}
              </div>
              <div className="callout-info">
                <span>
                  <strong>Publishing your own template shares the shape, never the data.</strong>{" "}
                  Connections become placeholders and fixtures are stripped.
                </span>
              </div>
            </div>
          </div>

          <div className="content-card">
            <div className="card-heading">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Code2 size={18} />
                <h2>Embed in your product</h2>
              </div>
              <span className="pill-info">Scale plan</span>
            </div>
            <div className="panel-body">
              <pre>{`import { fnf } from "@fnf/embed";

const session = await fnf.session({
  tenant: "customer_8831",
  token: serverIssuedToken, // 10 min, scoped
  theme: { accent: "#6249BE", radius: 18 },
  allow: ["workflows", "runs"],
  hide: ["billing", "marketplace"]
});

session.mount("#automation-studio");`}</pre>
              {embedKey && <p className="ok">Generated scoped embed key: <code>{embedKey}</code></p>}
              <div className="button-group">
                <Button className="primary" style={{ flex: 1 }} onClick={() => setEmbedKey("fnf_emb_live_8831_x9k2")}>
                  <KeyRound size={15} /> Create an embed key
                </Button>
                <Button><BookOpen size={15} /> Read the docs</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
