"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Play, ShieldAlert, Sparkles, XCircle } from "lucide-react";
import { Button } from "../ui/button";

type ApprovalItem = {
  id: string;
  title: string;
  subtitle: string;
  timeLeft: string;
  invoice?: string;
  reason?: string;
  nextStep?: string;
  status: "waiting" | "approved" | "rejected";
};

const initialApprovals: ApprovalItem[] = [
  {
    id: "app-1",
    title: "Refund ₹12,400 to Northwind Ltd",
    subtitle: "Refund approval · step 4 of 6 · run_55a1bb70 · requested by form at 14:01",
    timeLeft: "4 h left",
    invoice: "INV-2026-0412",
    reason: "Duplicate charge",
    nextStep: "Stripe refund · live key",
    status: "waiting",
  },
  {
    id: "app-2",
    title: "Publish v8 of Lead triage to production",
    subtitle: "Requested by Tanvir · an editor cannot publish",
    timeLeft: "1 h ago",
    status: "waiting",
  },
  {
    id: "app-3",
    title: "Send 42 intro emails",
    subtitle: "Welcome sequence · batched because the list exceeds 25",
    timeLeft: "3 h ago",
    status: "waiting",
  },
  {
    id: "app-4",
    title: "Refund ₹3,100 to Vertex",
    subtitle: "Approved yesterday · the run finished at 09:12",
    timeLeft: "Done",
    status: "approved",
  },
];

export function TasksScreen({ onOpenRuns }: { onOpenRuns: () => void }) {
  const [items, setItems] = useState<ApprovalItem[]>(initialApprovals);
  const [fixture, setFixture] = useState("duplicate-charge.json · 1 item");
  const [blockStripe, setBlockStripe] = useState(true);
  const [blockSlack, setBlockSlack] = useState(true);
  const [blockGate, setBlockGate] = useState(true);
  const [simResult, setSimResult] = useState({
    duration: "0.4s",
    steps: "6 of 6",
    intercepted: [blockStripe, blockSlack, blockGate].filter(Boolean).length,
    sideEffects: "None",
    branch: "Approved → refund",
  });
  const [savedTest, setSavedTest] = useState(false);

  const waitingCount = items.filter((i) => i.status === "waiting").length;

  function decide(id: string, status: "approved" | "rejected") {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  }

  function runSimulation() {
    const blockedCount = [blockStripe, blockSlack, blockGate].filter(Boolean).length;
    setSimResult({
      duration: blockedCount === 3 ? "0.4s" : "1.1s",
      steps: "6 of 6",
      intercepted: blockedCount,
      sideEffects: blockedCount === 3 ? "None" : `${3 - blockedCount} live call(s)`,
      branch: fixture.includes("low") ? "Rejected → notify" : "Approved → refund",
    });
  }

  return (
    <>
      <div className="section-heading">
        <div>
          <h1>When a person is in the loop</h1>
          <p>
            A waiting run costs nothing while it waits. Test the whole thing against fixtures
            before a single real call is made.
          </p>
        </div>
      </div>

      <div className="split-2">
        <div className="content-card">
          <div className="card-heading">
            <div>
              <h2>Approvals</h2>
              <p>{waitingCount} waiting on you</p>
            </div>
            <span className="pill-neutral">Oldest first</span>
          </div>

          {items.map((item, idx) => (
            <div key={item.id} className={`approval-row ${idx === 0 && item.status === "waiting" ? "highlight" : ""}`}>
              <div className="approval-head">
                <span className="row-icon">
                  {item.status === "approved" ? (
                    <CheckCircle2 size={17} />
                  ) : item.status === "rejected" ? (
                    <XCircle size={17} />
                  ) : (
                    <Clock size={17} />
                  )}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <strong>{item.title}</strong>
                    {item.status === "waiting" ? (
                      <span className="pill-warn">{item.timeLeft}</span>
                    ) : item.status === "approved" ? (
                      <span className="success-pill">Done</span>
                    ) : (
                      <span className="pill-danger">Rejected</span>
                    )}
                  </div>
                  <small>{item.subtitle}</small>
                </div>
              </div>

              {item.invoice && item.status === "waiting" && (
                <div className="kv-box">
                  <div><span>Invoice</span><strong>{item.invoice}</strong></div>
                  <div><span>Reason given</span><strong>{item.reason}</strong></div>
                  <div><span>Next step if approved</span><strong className="danger-text">{item.nextStep}</strong></div>
                </div>
              )}

              {item.status === "waiting" && (
                <div className="button-group" style={{ marginTop: 10 }}>
                  <Button size="sm" className="primary" onClick={() => decide(item.id, "approved")}>
                    Approve
                  </Button>
                  <Button size="sm" onClick={() => decide(item.id, "rejected")}>
                    Reject
                  </Button>
                  <Button size="sm" onClick={onOpenRuns}>
                    Open the run
                  </Button>
                </div>
              )}
            </div>
          ))}

          <div className="callout-info">
            <Clock size={16} />
            <span>
              <strong>A timeout is a decision too.</strong> If nobody answers in 24 hours this run
              takes the rejected branch and records who was asked, so it never silently disappears.
            </span>
          </div>
        </div>

        <div className="content-card">
          <div className="card-heading">
            <div>
              <h2>Simulation lab</h2>
              <p>Refund approval · draft v4</p>
            </div>
            <span className="pill-info">No external calls</span>
          </div>

          <div className="panel-body">
            <label>
              Fixture
              <select value={fixture} onChange={(e) => setFixture(e.target.value)}>
                <option>duplicate-charge.json · 1 item</option>
                <option>low-value-refund.json · 1 item</option>
                <option>batch-payout.json · 12 items</option>
              </select>
            </label>

            <div>
              <span className="field-label">What is blocked</span>
              <div className="check-stack">
                <label className="check-card">
                  <input type="checkbox" checked={blockStripe} onChange={(e) => setBlockStripe(e.target.checked)} />
                  <span>Stripe refund — returns a recorded response</span>
                </label>
                <label className="check-card">
                  <input type="checkbox" checked={blockSlack} onChange={(e) => setBlockSlack(e.target.checked)} />
                  <span>Slack message — captured, not sent</span>
                </label>
                <label className="check-card">
                  <input type="checkbox" checked={blockGate} onChange={(e) => setBlockGate(e.target.checked)} />
                  <span>Approval gate — auto-approve after 0 s</span>
                </label>
              </div>
            </div>

            {(!blockStripe || !blockSlack || !blockGate) ? (
              <div className="callout-danger">
                <ShieldAlert size={16} />
                <span>
                  Unticking a box lets a real call through, with a real credential. On a live Stripe
                  key that moves real money.
                </span>
              </div>
            ) : (
              <div className="callout-danger subtle">
                <ShieldAlert size={16} />
                <span>
                  Unticking a box lets a real call through, with a real credential. On a live Stripe
                  key that moves real money.
                </span>
              </div>
            )}

            <div className="sim-summary">
              <div className="sim-head">
                <strong>Last simulated run</strong>
                <span className="success-pill">Succeeded · {simResult.duration}</span>
              </div>
              <div className="kv-box">
                <div><span>Steps run</span><strong>{simResult.steps}</strong></div>
                <div><span>Calls intercepted</span><strong>{simResult.intercepted}</strong></div>
                <div><span>Real side effects</span><strong className="ok-text">{simResult.sideEffects}</strong></div>
                <div><span>Branch taken</span><strong>{simResult.branch}</strong></div>
              </div>
            </div>

            {savedTest && (
              <p className="ok" role="status">
                <Sparkles size={14} style={{ display: "inline", marginRight: 6 }} />
                Saved as a publish gate test. Future publishes will run this fixture automatically.
              </p>
            )}

            <div className="button-group" style={{ justifyContent: "space-between" }}>
              <Button className="primary" style={{ flex: 1 }} onClick={runSimulation}>
                <Play size={15} /> Run the simulation
              </Button>
              <Button onClick={() => setSavedTest(true)}>Save as a test</Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
