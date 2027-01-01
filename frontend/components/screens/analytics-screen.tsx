"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "../ui/button";

const dailyBars = [
  52, 60, 44, 65, 68, 28, 22, 56, 62, 66, 72, 75, 29, 24, 66, 70, 38, 72, 76, 30, 22, 68, 74, 78, 80, 32, 26, 76, 74,
];

const workflows = [
  { name: "Lead triage", runs: "24,108", success: "99.6%", p95: "1.9s", bad: false },
  { name: "Welcome sequence", runs: "8,440", success: "99.9%", p95: "2.4s", bad: false },
  { name: "Invoice extract", runs: "4,961", success: "94.2%", p95: "21.7s", bad: true },
  { name: "Refund approval", runs: "612", success: "99.0%", p95: "6h 11m", bad: false },
  { name: "Other · 10 workflows", runs: "291", success: "98.6%", p95: "3.3s", bad: false },
];

export function AnalyticsScreen({ totalRuns }: { totalRuns: number }) {
  const [range, setRange] = useState("Last 30 days");

  return (
    <>
      <div className="section-heading">
        <div>
          <h1>Analytics</h1>
          <p>Workspace performance · {range} ({totalRuns} recorded local runs)</p>
        </div>
        <div className="button-group">
          <select value={range} onChange={(e) => setRange(e.target.value)} aria-label="Date range">
            <option>Last 30 days</option>
            <option>Last 7 days</option>
            <option>Last 90 days</option>
          </select>
          <Button>Schedule a report</Button>
          <Button className="primary">
            <Download size={15} /> Export
          </Button>
        </div>
      </div>

      <div className="overview-grid overview-grid-4">
        <div className="metric-card">
          <span>Runs completed</span>
          <strong>38,412</strong>
          <small className="ok-text">▲ 18% on the previous 30 days</small>
        </div>
        <div className="metric-card">
          <span>Success rate</span>
          <strong>99.1%</strong>
          <small className="ok-text">▲ 0.4 points</small>
        </div>
        <div className="metric-card">
          <span>Hours saved</span>
          <strong>1,640</strong>
          <small>At 2.6 min per manual run</small>
        </div>
        <div className="metric-card">
          <span>p95 duration</span>
          <strong>4.8s</strong>
          <small className="danger-text">▼ 1.1s slower</small>
        </div>
      </div>

      <div className="dashboard-columns">
        <div className="content-card">
          <div className="card-heading">
            <h2>Runs per day</h2>
            <div className="button-group" style={{ fontSize: 12 }}>
              <span className="ok-text">● Succeeded</span>
              <span className="danger-text">● Failed</span>
            </div>
          </div>
          <div className="panel-body">
            <div className="bar-chart" aria-label="Runs per day bar chart">
              {dailyBars.map((h, i) => (
                <span
                  key={i}
                  className={`chart-bar ${i === 16 ? "failed" : ""}`}
                  style={{ height: `${h}%` }}
                  title={`Day ${i + 1}`}
                />
              ))}
            </div>
            <div className="chart-axis">
              <span>26 Nov</span>
              <span>3 Dec</span>
              <span>10 Dec</span>
              <span>17 Dec</span>
              <span>25 Dec</span>
            </div>
            <p className="muted">
              The dip on 12 December is the Google Sheets outage. Weekends are consistently a third
              of weekday volume.
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
          <div className="content-card">
            <div className="card-heading">
              <h2>By workflow</h2>
            </div>
            <div className="table-scroll">
              <table className="app-table">
                <thead>
                  <tr>
                    <th>Workflow</th>
                    <th>Runs</th>
                    <th>Success</th>
                    <th>p95</th>
                  </tr>
                </thead>
                <tbody>
                  {workflows.map((w) => (
                    <tr key={w.name}>
                      <td><strong>{w.name}</strong></td>
                      <td>{w.runs}</td>
                      <td className={w.bad ? "danger-text" : "ok-text"}>{w.success}</td>
                      <td className={w.bad ? "danger-text" : ""}>{w.p95}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="content-card">
            <div className="card-heading">
              <h2>Where the failures are</h2>
            </div>
            <div className="panel-body">
              <div className="fail-meter">
                <div><span>External API refused</span><strong>214</strong></div>
                <span className="meter-track"><i style={{ width: "68%", background: "#c94a38" }} /></span>
              </div>
              <div className="fail-meter">
                <div><span>Credential expired</span><strong>81</strong></div>
                <span className="meter-track"><i style={{ width: "26%", background: "#b87a1e" }} /></span>
              </div>
              <div className="fail-meter">
                <div><span>Timed out</span><strong>48</strong></div>
                <span className="meter-track"><i style={{ width: "16%", background: "#4375b8" }} /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
