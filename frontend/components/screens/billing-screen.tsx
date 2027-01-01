"use client";

import { useState } from "react";
import { AlertTriangle, Check, X } from "lucide-react";
import { Button } from "../ui/button";

const quotas = [
  { label: "Workflow runs", value: "38,412 of 50,000", pct: 77, warn: false },
  { label: "AI tokens", value: "8.6M of 10M", pct: 86, warn: true, note: "At the current rate this is exhausted on 29 December. Overage is billed at ₹72 per million." },
  { label: "Concurrent runs", value: "34 peak of 100", pct: 34, warn: false },
  { label: "Stored payloads", value: "41 GB of 100 GB", pct: 41, warn: false },
  { label: "Seats", value: "5 of 10", pct: 50, warn: false },
];

const charges = [
  ["Growth plan", "1 month", "₹24,000", "₹24,000"],
  ["Seats above 5", "0", "₹1,200 each", "₹0"],
  ["Run overage", "0", "₹0.40 each", "₹0"],
  ["AI token overage", "Projected 1.1M", "₹72 per M", "₹79 projected"],
  ["Storage above 100 GB", "0 GB", "₹18 per GB", "₹0"],
];

export function BillingScreen() {
  const [plan, setPlan] = useState<"growth" | "scale">("growth");

  return (
    <div className="billing-screen">
      <div className="section-heading billing-heading">
        <div>
          <h1>Usage &amp; billing</h1>
          <p>Growth plan · billing period 1–31 December 2026</p>
        </div>
        <div className="button-group">
          <Button>Invoices</Button>
          <Button className="primary" onClick={() => setPlan(plan === "growth" ? "scale" : "growth")}>
            Change plan
          </Button>
        </div>
      </div>

      <div className="dashboard-columns billing-grid">
        <div className="billing-column billing-main-column">
          <div className="content-card billing-card billing-quota-card">
            <div className="card-heading">
              <h2>Quotas this period</h2>
              <span>6 days remaining</span>
            </div>
            <div className="panel-body">
              {quotas.map((q) => (
                <div key={q.label} className="quota-row">
                  <div className="quota-head">
                    <strong>{q.label}</strong>
                    <span className={q.warn ? "warn-text" : ""}>{q.value}</span>
                  </div>
                  <div className="quota-track">
                    <span className={q.warn ? "warn" : ""} style={{ width: `${q.pct}%` }} />
                  </div>
                  {q.note && <small className="muted">{q.note}</small>}
                </div>
              ))}
            </div>
          </div>

          <div className="content-card billing-card billing-charges-card">
            <div className="card-heading">
              <h2>This period&apos;s charges</h2>
            </div>
            <div className="table-scroll">
              <table className="app-table">
                <thead>
                  <tr>
                    <th>Line</th>
                    <th>Quantity</th>
                    <th>Rate</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {charges.map(([line, qty, rate, amt]) => (
                    <tr key={line}>
                      <td><strong>{line}</strong></td>
                      <td>{qty}</td>
                      <td>{rate}</td>
                      <td><strong className={amt.includes("projected") ? "warn-text" : ""}>{amt}</strong></td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={3}><strong>Due 1 January 2027</strong></td>
                    <td><strong>₹24,079</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="billing-column billing-plan-column">
          <div className="content-card billing-card billing-plan-card">
            <div className="card-heading">
              <h2>Growth</h2>
              {plan === "growth" && <span className="success-pill">Current</span>}
            </div>
            <div className="panel-body">
              <div className="plan-price"><strong>₹24,000</strong><span>/ month</span></div>
              <ul className="scope-list">
                <li><Check size={14} className="ok-text" /> 50,000 runs, 10 seats</li>
                <li><Check size={14} className="ok-text" /> 100 concurrent runs</li>
                <li><Check size={14} className="ok-text" /> 90-day run history</li>
                <li><Check size={14} className="ok-text" /> Simulation lab and approvals</li>
                <li><X size={14} className="danger-text" /> No SSO, no audit export</li>
              </ul>
            </div>
          </div>

          <div className="content-card billing-card billing-plan-card" style={{ borderColor: "var(--pill-border)" }}>
            <div className="card-heading">
              <h2>Scale</h2>
              {plan === "scale" && <span className="success-pill">Current</span>}
            </div>
            <div className="panel-body">
              <div className="plan-price"><strong>₹68,000</strong><span>/ month</span></div>
              <ul className="scope-list">
                <li><Check size={14} className="ok-text" /> 250,000 runs, 40 seats</li>
                <li><Check size={14} className="ok-text" /> 500 concurrent runs</li>
                <li><Check size={14} className="ok-text" /> SSO, audit export, 1-year history</li>
              </ul>
              <Button className="primary w-full" onClick={() => setPlan("scale")}>
                Compare the plans
              </Button>
            </div>
          </div>

          <div className="callout-warn billing-warning">
            <AlertTriangle size={16} />
            <span>
              <strong>A quota never kills a run.</strong> Past the limit, new events queue and you
              are told. A run already in flight always finishes.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
